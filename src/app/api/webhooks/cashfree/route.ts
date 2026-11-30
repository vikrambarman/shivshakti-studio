import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getCashfreeOrder, getCashfreePayments, verifyCashfreeWebhookSignature } from "@/lib/cashfree/client";
import { mapPaymentMethod, mapPaymentStatus } from "@/lib/cashfree/map";
import type { CashfreeWebhookPayload } from "@/lib/cashfree/types";
import { recordPaymentAndSettle } from "@/lib/services/invoice-settlement";
import { sendReceiptEmail } from "@/server/actions/billing";
import { amountsEqual } from "@/lib/money";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: false, error: "Method not allowed" }, { status: 405 });
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");
  const timestamp = req.headers.get("x-webhook-timestamp");

  // 1) Signature verify
  let valid = false;
  try {
    valid = verifyCashfreeWebhookSignature({ rawBody, signature, timestamp });
  } catch {
    valid = false;
  }
  if (!valid) {
    console.warn("[cashfree:webhook] invalid signature");
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 401 });
  }

  let payload: CashfreeWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as CashfreeWebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const type = payload.type || "UNKNOWN";
  const orderId = payload.data?.order?.order_id;
  const cfPaymentId = payload.data?.payment?.cf_payment_id;

  if (!orderId) {
    return NextResponse.json({ ok: true, ignored: "NO_ORDER_ID" });
  }

  // 2) Idempotency ledger — same event dobara process nahi hoga
  const eventId = cfPaymentId ? `${type}:${cfPaymentId}` : `${type}:${orderId}:${payload.event_time ?? ""}`;
  try {
    await db.paymentEvent.create({
      data: { eventId, type, payload: payload as Prisma.InputJsonValue },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    throw error;
  }

  try {
    const invoice = await db.invoice.findUnique({
      where: { cashfreeOrderId: orderId },
      select: { id: true, totalAmount: true, amountPaid: true, status: true },
    });

    if (!invoice) {
      await markEvent(eventId, "INVOICE_NOT_FOUND");
      return NextResponse.json({ ok: true, ignored: "INVOICE_NOT_FOUND" });
    }

    // 3) Source of truth = Cashfree API (webhook payload par blind trust nahi)
    const order = await getCashfreeOrder(orderId);
    const payments = await getCashfreePayments(orderId);
    const gatewayPayment =
      payments.find((p) => String(p.cf_payment_id) === String(cfPaymentId)) ??
      payments.find((p) => p.payment_status === "SUCCESS") ??
      payments[0];

    const status = mapPaymentStatus(gatewayPayment?.payment_status);

    if (order.order_status === "PAID" && status === "SUCCESS" && gatewayPayment) {
      const due = invoice.totalAmount - invoice.amountPaid;
      const paidAmount = Number(gatewayPayment.payment_amount);

      if (!amountsEqual(paidAmount, due) && invoice.status !== "PAID") {
        await markEvent(eventId, `AMOUNT_MISMATCH paid=${paidAmount} due=${due}`);
        return NextResponse.json({ ok: true, ignored: "AMOUNT_MISMATCH" });
      }

      const result = await recordPaymentAndSettle({
        invoiceId: invoice.id,
        amount: paidAmount,
        status: "SUCCESS",
        method: mapPaymentMethod(gatewayPayment),
        orderId,
        paymentId: String(gatewayPayment.cf_payment_id),
        reference: gatewayPayment.bank_reference ?? gatewayPayment.auth_id ?? null,
        source: "WEBHOOK",
        raw: payload,
      });

      if (result.outcome === "SETTLED" && result.receiptId) {
        await sendReceiptEmail(result.receiptId).catch((e) => console.error("[receipt:email]", e));
      }

      await markEvent(eventId, null);
      return NextResponse.json({ ok: true, outcome: result.outcome });
    }

    // Failed / dropped -> log only, invoice retry ke liye PENDING rahega
    await recordPaymentAndSettle({
      invoiceId: invoice.id,
      amount: Number(gatewayPayment?.payment_amount ?? payload.data?.order?.order_amount ?? 0),
      status: status === "SUCCESS" ? "PENDING" : status,
      method: mapPaymentMethod(gatewayPayment),
      orderId,
      paymentId: gatewayPayment ? String(gatewayPayment.cf_payment_id) : null,
      errorCode: payload.data?.error_details?.error_code ?? gatewayPayment?.error_details?.error_code ?? null,
      errorDescription:
        payload.data?.error_details?.error_description ??
        gatewayPayment?.error_details?.error_description ??
        gatewayPayment?.payment_message ??
        null,
      source: "WEBHOOK",
      raw: payload,
    });

    await markEvent(eventId, null);
    return NextResponse.json({ ok: true, outcome: "LOGGED" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    await markEvent(eventId, message);
    console.error("[cashfree:webhook]", message);
    // 500 -> Cashfree retry karega (ledger duplicate hone par bhi retry safe hai? nahi:
    // is liye failed event ko delete kar dete hain taaki retry process ho sake)
    await db.paymentEvent.deleteMany({ where: { eventId, processed: false } });
    return NextResponse.json({ ok: false, error: "Processing failed" }, { status: 500 });
  }
}

async function markEvent(eventId: string, error: string | null) {
  await db.paymentEvent.updateMany({
    where: { eventId },
    data: { processed: !error, processingError: error },
  });
}