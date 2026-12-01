"use server";

import { revalidatePath } from "next/cache";
import { addMinutes } from "date-fns";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { AppError, toErrorMessage, type ActionResult } from "@/lib/errors";
import { getAppUrl } from "@/lib/app-url";
import { amountsEqual, roundMoney } from "@/lib/money";
import { createCashfreeOrder, getCashfreeOrder, getCashfreePayments, sanitizeOrderId } from "@/lib/cashfree/client";
import { getCashfreeConfig } from "@/lib/cashfree/config";
import { mapPaymentMethod, mapPaymentStatus } from "@/lib/cashfree/map";
import {
  createCustomInvoice,
  createInvoiceFromProposal,
  createRenewalInvoice,
} from "@/lib/services/invoice-create";
import { recordPaymentAndSettle } from "@/lib/services/invoice-settlement";
import { getReceiptPdfData } from "@/lib/services/receipt-service";
import { sendEmail } from "@/lib/email/client";
import { invoiceEmailTemplate, receiptEmailTemplate } from "@/lib/email/templates";
import {
  customInvoiceSchema,
  invoiceFromProposalSchema,
  offlinePaymentSchema,
  renewalInvoiceSchema,
  type CustomInvoiceInput,
  type InvoiceFromProposalInput,
  type OfflinePaymentInput,
  type RenewalInvoiceInput,
} from "@/server/validations/billing";
import type { UserRole } from "@prisma/client";
import { auditFromSession } from "@/lib/audit";

const STAFF: UserRole[] = ["ADMIN", "MANAGER"];

async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHENTICATED", "Please login again", 401);
  return session.user;
}

async function requireStaff(roles: UserRole[] = STAFF) {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new AppError("FORBIDDEN", "Not allowed", 403);
  return user;
}

/** Invoice access: staff = all, client = only own */
async function loadAuthorizedInvoice(invoiceId: string) {
  const user = await requireUser();
  const invoice = await db.invoice.findUnique({
    where: { id: invoiceId },
    include: { client: true, items: true, payments: true, receipts: true },
  });
  if (!invoice) throw new AppError("INVOICE_NOT_FOUND", "Invoice not found", 404);
  if (user.role === "CLIENT" && invoice.clientId !== user.clientId) {
    throw new AppError("FORBIDDEN", "Not your invoice", 403);
  }
  return { user, invoice };
}

function revalidateBilling(invoiceId?: string) {
  revalidatePath("/billing");
  revalidatePath("/invoices");
  revalidatePath("/subscriptions");
  revalidatePath("/overview");
  revalidatePath("/dashboard");
  if (invoiceId) {
    revalidatePath(`/billing/${invoiceId}`);
    revalidatePath(`/invoices/${invoiceId}`);
  }
}

/* ---------------- CREATE INVOICES ---------------- */

export async function createInvoiceFromProposalAction(
  input: InvoiceFromProposalInput
): Promise<ActionResult<{ invoiceId: string; invoiceNumber: string }>> {
  try {
    const user = await requireStaff();
    const data = invoiceFromProposalSchema.parse(input);
    const invoice = await createInvoiceFromProposal(data);

    await auditFromSession({ user })({
      action: "invoice.create",
      entityType: "Invoice",
      entityId: invoice.id,
      metadata: {
        invoiceNumber: invoice.invoiceNumber,
        type: invoice.type,
        totalAmount: invoice.totalAmount,
        clientId: invoice.clientId,
        source: "proposal",
      },
    });

    revalidateBilling(invoice.id);

    return {
      success: true,
      data: { invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber },
      message: `Invoice ${invoice.invoiceNumber} created`,
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to create invoice") };
  }
}



export async function createRenewalInvoiceAction(
  input: RenewalInvoiceInput
): Promise<ActionResult<{ invoiceId: string; invoiceNumber: string }>> {
  try {
    const user = await requireUser();
    const data = renewalInvoiceSchema.parse(input);

    const clientId = user.role === "CLIENT" ? user.clientId : data.clientId;
    if (!clientId) throw new AppError("CLIENT_REQUIRED", "Client is required");

    const invoice = await createRenewalInvoice({
      clientId,
      subscriptionIds: data.subscriptionIds,
      taxRate: data.taxRate,
      dueDays: data.dueDays,
    });

    await auditFromSession({ user })({
      action: "invoice.create",
      entityType: "Invoice",
      entityId: invoice.id,
      metadata: {
        invoiceNumber: invoice.invoiceNumber,
        type: "SUBSCRIPTION_RENEWAL",
        totalAmount: invoice.totalAmount,
        subscriptionIds: data.subscriptionIds,
      },
    });

    revalidateBilling(invoice.id);
    return {
      success: true,
      data: { invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber },
      message: `Renewal invoice ${invoice.invoiceNumber} ready`,
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to create renewal invoice") };
  }
}


export async function createCustomInvoiceAction(
  input: CustomInvoiceInput
): Promise<ActionResult<{ invoiceId: string; invoiceNumber: string }>> {
  try {
    const user = await requireStaff();
    const data = customInvoiceSchema.parse(input);
    const invoice = await createCustomInvoice(data);

    await auditFromSession({ user })({
      action: "invoice.create",
      entityType: "Invoice",
      entityId: invoice.id,
      metadata: {
        invoiceNumber: invoice.invoiceNumber,
        type: invoice.type,
        totalAmount: invoice.totalAmount,
        itemsCount: data.items.length,
      },
    });

    revalidateBilling(invoice.id);
    return {
      success: true,
      data: { invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber },
      message: `Invoice ${invoice.invoiceNumber} created`,
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to create invoice") };
  }
}


/* ---------------- CHECKOUT ---------------- */

export async function startInvoicePaymentAction(invoiceId: string): Promise<
  ActionResult<{
    paymentSessionId: string;
    orderId: string;
    mode: "sandbox" | "production";
    amount: number;
  }>
> {
  try {
    const { invoice } = await loadAuthorizedInvoice(invoiceId);

    if (invoice.status === "PAID") throw new AppError("ALREADY_PAID", "Invoice already paid");
    if (invoice.status === "CANCELLED") throw new AppError("CANCELLED", "Invoice cancelled");

    const due = roundMoney(invoice.totalAmount - invoice.amountPaid);
    if (due < 1) throw new AppError("INVALID_AMOUNT", "Due amount must be at least ₹1");

    const cfg = getCashfreeConfig();
    const appUrl = getAppUrl();
    const now = new Date();

    // Reuse active order (double-click / refresh safe)
    const reusable =
      invoice.cashfreeOrderId &&
      invoice.cashfreePaymentSessionId &&
      invoice.cashfreeOrderExpiresAt &&
      invoice.cashfreeOrderExpiresAt.getTime() > now.getTime() + 60_000;

    if (reusable) {
      try {
        const order = await getCashfreeOrder(invoice.cashfreeOrderId!);
        if (order.order_status === "ACTIVE" && amountsEqual(order.order_amount, due)) {
          return {
            success: true,
            data: {
              paymentSessionId: order.payment_session_id,
              orderId: order.order_id,
              mode: cfg.env,
              amount: due,
            },
          };
        }
        if (order.order_status === "PAID") {
          await syncInvoicePaymentAction(invoice.id);
          throw new AppError("ALREADY_PAID", "Payment already received. Refreshing…");
        }
      } catch (error) {
        if (error instanceof AppError && error.code === "ALREADY_PAID") throw error;
        // order fetch fail -> naya order bana denge
      }
    }

    const attempt = invoice.payments.length + 1;
    const orderId = sanitizeOrderId(`${invoice.invoiceNumber}-A${attempt}-${now.getTime().toString(36)}`);
    const expiry = addMinutes(now, 30);

    const order = await createCashfreeOrder({
      orderId,
      orderAmount: due,
      customerId: invoice.clientId,
      customerName: invoice.client.contactPerson || invoice.client.companyName,
      customerEmail: invoice.client.email,
      customerPhone: invoice.client.phone,
      returnUrl: `${appUrl}/payments/return?order_id={order_id}`,
      notifyUrl: `${appUrl}/api/webhooks/cashfree`,
      orderNote: `Invoice ${invoice.invoiceNumber}`,
      orderExpiryTime: expiry.toISOString(),
    });

    await db.invoice.update({
      where: { id: invoice.id },
      data: {
        cashfreeOrderId: order.order_id,
        cashfreePaymentSessionId: order.payment_session_id,
        cashfreeOrderExpiresAt: order.order_expiry_time ? new Date(order.order_expiry_time) : expiry,
      },
    });

    return {
      success: true,
      data: {
        paymentSessionId: order.payment_session_id,
        orderId: order.order_id,
        mode: cfg.env,
        amount: due,
      },
    };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Unable to start payment") };
  }
}

/** Cashfree API se verify karke settle (webhook ka backup / return page) */
export async function syncInvoicePaymentAction(
  invoiceId: string
): Promise<ActionResult<{ status: string; message?: string }>> {
  try {
    const { invoice } = await loadAuthorizedInvoice(invoiceId);
    if (!invoice.cashfreeOrderId) {
      return { success: true, data: { status: invoice.status } };
    }

    const order = await getCashfreeOrder(invoice.cashfreeOrderId);

    if (order.order_status !== "PAID") {
      return {
        success: true,
        data: { status: invoice.status, message: `Gateway order status: ${order.order_status}` },
      };
    }

    const payments = await getCashfreePayments(invoice.cashfreeOrderId);
    const success = payments.find((p) => p.payment_status === "SUCCESS");

    if (!success) {
      return { success: true, data: { status: invoice.status, message: "No successful payment yet" } };
    }

    const result = await recordPaymentAndSettle({
      invoiceId: invoice.id,
      amount: Number(success.payment_amount),
      status: "SUCCESS",
      method: mapPaymentMethod(success),
      orderId: invoice.cashfreeOrderId,
      paymentId: String(success.cf_payment_id),
      reference: success.bank_reference ?? success.auth_id ?? null,
      source: "MANUAL_SYNC",
      raw: success,
    });

    if (result.outcome === "SETTLED" && result.receiptId) {
      await sendReceiptEmail(result.receiptId).catch(() => null);
    }

    revalidateBilling(invoice.id);
    return { success: true, data: { status: result.outcome } };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Unable to verify payment") };
  }
}

/* ---------------- OFFLINE / ADMIN ---------------- */

export async function markInvoicePaidOfflineAction(
  input: OfflinePaymentInput
): Promise<ActionResult<{ outcome: string }>> {
  try {
    const user = await requireStaff(["ADMIN"]);
    const data = offlinePaymentSchema.parse(input);

    const invoice = await db.invoice.findUnique({ where: { id: data.invoiceId } });
    if (!invoice) throw new AppError("INVOICE_NOT_FOUND", "Invoice not found", 404);
    if (invoice.status === "PAID") throw new AppError("ALREADY_PAID", "Invoice already paid");
    if (invoice.status === "CANCELLED") throw new AppError("CANCELLED", "Invoice cancelled");

    const due = roundMoney(invoice.totalAmount - invoice.amountPaid);
    if (data.amount > due + 0.01) {
      throw new AppError("AMOUNT_TOO_HIGH", `Amount cannot exceed due ₹${due}`);
    }

    const result = await recordPaymentAndSettle({
      invoiceId: invoice.id,
      amount: data.amount,
      status: "SUCCESS",
      method: data.method,
      reference: data.reference ?? `OFFLINE-${Date.now()}`,
      source: "OFFLINE",
    });

    await auditFromSession({ user })({
      action: "payment.record_offline",
      entityType: "Invoice",
      entityId: invoice.id,
      metadata: {
        amount: data.amount,
        method: data.method,
        reference: data.reference,
        outcome: result.outcome,
      },
    });

    if (result.outcome === "SETTLED" && result.receiptId) {
      await sendReceiptEmail(result.receiptId).catch(() => null);
    }

    revalidateBilling(invoice.id);
    return { success: true, data: { outcome: result.outcome }, message: "Offline payment recorded" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to record payment") };
  }
}


export async function cancelInvoiceAction(invoiceId: string): Promise<ActionResult> {
  try {
    const user = await requireStaff(["ADMIN"]);
    const invoice = await db.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) throw new AppError("INVOICE_NOT_FOUND", "Invoice not found", 404);
    if (invoice.amountPaid > 0) {
      throw new AppError("HAS_PAYMENTS", "Paid invoice cannot be cancelled. Refund instead.");
    }

    await db.invoice.update({
      where: { id: invoiceId },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });

    await auditFromSession({ user })({
      action: "invoice.cancel",
      entityType: "Invoice",
      entityId: invoiceId,
      metadata: { invoiceNumber: invoice.invoiceNumber },
    });

    revalidateBilling(invoiceId);
    return { success: true, message: "Invoice cancelled" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to cancel invoice") };
  }
}


/* ---------------- EMAIL ---------------- */

export async function sendInvoiceEmailAction(invoiceId: string): Promise<ActionResult> {
  try {
    const { invoice, user } = await loadAuthorizedInvoice(invoiceId);
    const appUrl = getAppUrl();
    const tpl = invoiceEmailTemplate({
      clientName: invoice.client.contactPerson || invoice.client.companyName,
      invoiceNumber: invoice.invoiceNumber,
      total: invoice.totalAmount,
      dueDate: invoice.dueDate,
      payUrl: `${appUrl}/invoices/${invoice.id}`,
      // ✅ NEW: Items list pass karein
      items: invoice.items.map((i) => ({ 
        description: i.description, 
        amount: i.amount 
      })),
    });

    await sendEmail({ to: invoice.client.email, ...tpl });

    await auditFromSession({ user })({
      action: "invoice.email_sent",
      entityType: "Invoice",
      entityId: invoiceId,
      metadata: { to: invoice.client.email },
    });

    return { success: true, message: "Invoice emailed to client" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to send email") };
  }
}


/** Internal: webhook/sync/offline ke baad receipt email + PDF attachment */
export async function sendReceiptEmail(receiptId: string) {
  const { receipt, invoice, payment, bytes } = await getReceiptPdfData(receiptId);
  const appUrl = getAppUrl();

  const tpl = receiptEmailTemplate({
    clientName: invoice.client.contactPerson || invoice.client.companyName,
    receiptNumber: receipt.receiptNumber,
    invoiceNumber: invoice.invoiceNumber,
    amount: receipt.amount,
    balance: Math.max(0, roundMoney(invoice.totalAmount - invoice.amountPaid)),
    portalUrl: `${appUrl}/invoices/${invoice.id}`,
    paymentMethod: payment?.method === "UNKNOWN" ? "Online Payment" : payment?.method,
    transactionId: payment?.cashfreePaymentId || payment?.gatewayReference || undefined,
    paidAt: payment?.settledAt || receipt.issuedAt,
  });

  await sendEmail({
    to: invoice.client.email,
    ...tpl,
    attachments: [
      {
        filename: `${receipt.receiptNumber.replace(/\//g, "-")}.pdf`,
        content: Buffer.from(bytes).toString("base64"),
      },
    ],
  });
}
