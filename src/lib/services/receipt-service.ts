import "server-only";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { buildReceiptPdf } from "@/lib/pdf/receipt";

export async function getReceiptPdfData(receiptId: string) {
  const receipt = await db.receipt.findUnique({
    where: { id: receiptId },
    include: { invoice: { include: { client: true, items: true } }, payment: true },
  });
  if (!receipt) throw new AppError("RECEIPT_NOT_FOUND", "Receipt not found", 404);

  const { invoice, payment } = receipt;

  const bytes = await buildReceiptPdf({
    receiptNumber: receipt.receiptNumber,
    issuedAt: receipt.issuedAt,
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.issuedAt,
    client: invoice.client,
    items: invoice.items.map((i) => ({
      description: i.description,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      amount: i.amount,
    })),
    subtotal: invoice.subtotal,
    taxRate: invoice.taxRate,
    taxAmount: invoice.taxAmount,
    totalAmount: invoice.totalAmount,
    amountPaid: invoice.amountPaid,
    paidNow: receipt.amount,
    paymentMethod: payment.method,
    reference: payment.gatewayReference ?? payment.cashfreePaymentId,
  });

    return { receipt, invoice, payment, bytes };

}