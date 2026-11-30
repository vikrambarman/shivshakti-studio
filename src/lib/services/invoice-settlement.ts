import "server-only";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { amountsEqual, roundMoney } from "@/lib/money";
import { nextReceiptNumber } from "./numbering";
import { addCycle, renewalBaseDate } from "./billing-cycle";
import type { PaymentMethod, Prisma } from "@prisma/client";

export interface SettlementInput {
  invoiceId: string;
  amount: number;
  status: "SUCCESS" | "FAILED" | "PENDING" | "USER_DROPPED";
  method?: PaymentMethod;
  orderId?: string | null;
  paymentId?: string | null;
  reference?: string | null;
  errorCode?: string | null;
  errorDescription?: string | null;
  source: "WEBHOOK" | "RETURN_VERIFY" | "MANUAL_SYNC" | "OFFLINE";
  raw?: unknown;
}

export type SettlementOutcome =
  | { outcome: "SETTLED"; receiptId?: string; receiptNumber?: string; invoiceId: string }
  | { outcome: "PARTIAL"; invoiceId: string }
  | { outcome: "DUPLICATE"; invoiceId: string }
  | { outcome: "LOGGED"; invoiceId: string }
  | { outcome: "IGNORED"; reason: string };

export async function recordPaymentAndSettle(input: SettlementInput): Promise<SettlementOutcome> {
  return db.$transaction(async (tx) => {
    const invoice = await tx.invoice.findUnique({
      where: { id: input.invoiceId },
      include: { items: true, client: true },
    });

    if (!invoice) throw new AppError("INVOICE_NOT_FOUND", "Invoice not found", 404);
    if (invoice.status === "CANCELLED") return { outcome: "IGNORED", reason: "INVOICE_CANCELLED" };

    // 1) Gateway payment id se dedupe (webhook replay / return + webhook race)
    if (input.paymentId) {
      const duplicate = await tx.payment.findUnique({
        where: { cashfreePaymentId: String(input.paymentId) },
        select: { id: true },
      });
      if (duplicate) return { outcome: "DUPLICATE", invoiceId: invoice.id };
    }

    // 2) Non-success attempts sirf log karo, invoice PENDING hi rahe (retry allowed)
    if (input.status !== "SUCCESS") {
      await tx.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: roundMoney(input.amount || 0),
          currency: invoice.currency,
          status: input.status === "USER_DROPPED" ? "USER_DROPPED" : input.status === "FAILED" ? "FAILED" : "PENDING",
          method: input.method ?? "UNKNOWN",
          cashfreeOrderId: input.orderId ?? invoice.cashfreeOrderId,
          cashfreePaymentId: input.paymentId ? String(input.paymentId) : null,
          gatewayReference: input.reference ?? null,
          errorCode: input.errorCode ?? null,
          errorDescription: input.errorDescription ?? null,
          source: input.source,
          rawPayload: (input.raw ?? undefined) as Prisma.InputJsonValue | undefined,
        },
      });
      return { outcome: "LOGGED", invoiceId: invoice.id };
    }

    // 3) Amount tampering check — due amount se match hona chahiye
    const due = roundMoney(invoice.totalAmount - invoice.amountPaid);
    if (!amountsEqual(input.amount, due)) {
      await tx.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: roundMoney(input.amount),
          status: "FAILED",
          method: input.method ?? "UNKNOWN",
          cashfreeOrderId: input.orderId ?? invoice.cashfreeOrderId,
          cashfreePaymentId: input.paymentId ? String(input.paymentId) : null,
          errorCode: "AMOUNT_MISMATCH",
          errorDescription: `Expected ${due}, received ${input.amount}`,
          source: input.source,
          rawPayload: (input.raw ?? undefined) as Prisma.InputJsonValue | undefined,
        },
      });
      throw new AppError("AMOUNT_MISMATCH", "Paid amount does not match invoice due amount", 409);
    }

    // 4) Payment record
    const payment = await tx.payment.create({
      data: {
        invoiceId: invoice.id,
        amount: roundMoney(input.amount),
        currency: invoice.currency,
        status: "SUCCESS",
        method: input.method ?? "UNKNOWN",
        cashfreeOrderId: input.orderId ?? invoice.cashfreeOrderId,
        cashfreePaymentId: input.paymentId ? String(input.paymentId) : null,
        gatewayReference: input.reference ?? null,
        source: input.source,
        settledAt: new Date(),
        rawPayload: (input.raw ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });

    // 5) Atomic guard — parallel webhook me sirf ek hi PAID karega
    const newPaid = roundMoney(invoice.amountPaid + input.amount);
    const fullyPaid = newPaid >= roundMoney(invoice.totalAmount) - 0.01;

    const guard = await tx.invoice.updateMany({
      where: { id: invoice.id, status: { notIn: ["PAID", "CANCELLED"] } },
      data: {
        amountPaid: newPaid,
        status: fullyPaid ? "PAID" : "PARTIALLY_PAID",
        paidAt: fullyPaid ? new Date() : null,
      },
    });

    if (guard.count === 0) return { outcome: "DUPLICATE", invoiceId: invoice.id };

    // 6) Receipt (partial ka bhi receipt banta hai)
    const receiptNumber = await nextReceiptNumber(tx);
    const receipt = await tx.receipt.create({
      data: {
        receiptNumber,
        invoiceId: invoice.id,
        paymentId: payment.id,
        amount: roundMoney(input.amount),
        taxAmount: fullyPaid ? invoice.taxAmount : 0,
        snapshot: {
          invoiceNumber: invoice.invoiceNumber,
          clientName: invoice.client.companyName,
          clientEmail: invoice.client.email,
          items: invoice.items.map((i) => ({
            description: i.description,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            amount: i.amount,
          })),
          invoiceTotal: invoice.totalAmount,
          amountPaid: newPaid,
          paymentMethod: payment.method,
          reference: payment.gatewayReference ?? payment.cashfreePaymentId,
        } as Prisma.InputJsonValue,
      },
    });

    // 7) Fulfillment: subscriptions extend (sirf full payment par)
    if (fullyPaid) {
      for (const item of invoice.items) {
        if (!item.subscriptionId || item.billingCycle === "ONE_TIME") continue;

        const sub = await tx.clientSubscription.findUnique({
          where: { id: item.subscriptionId },
          select: { id: true, expiryDate: true },
        });
        if (!sub) continue;

        const base = renewalBaseDate(sub.expiryDate);
        const end = addCycle(base, item.billingCycle);

        await tx.clientSubscription.update({
          where: { id: sub.id },
          data: { expiryDate: end, isActive: true },
        });

        await tx.invoiceItem.update({
          where: { id: item.id },
          data: { periodStart: base, periodEnd: end },
        });

        // Naya cycle -> purane reminders reset (same stage dobara bhej sake)
        await tx.renewalReminder.deleteMany({ where: { subscriptionId: sub.id } });
      }
    }

    return {
      outcome: fullyPaid ? "SETTLED" : "PARTIAL",
      receiptId: receipt.id,
      receiptNumber: receipt.receiptNumber,
      invoiceId: invoice.id,
    };
  });
}