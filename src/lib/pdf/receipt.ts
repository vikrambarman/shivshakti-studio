import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { BUSINESS } from "@/lib/constants/business";
import { formatMoneyPlain } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export interface ReceiptPdfInput {
  receiptNumber: string;
  issuedAt: Date;
  invoiceNumber: string;
  invoiceDate: Date;
  client: {
    companyName: string;
    contactPerson?: string | null;
    email: string;
    phone?: string | null;
    address?: string | null;
    gstin?: string | null;
  };
  items: Array<{ description: string; quantity: number; unitPrice: number; amount: number }>;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  amountPaid: number;
  paidNow: number;
  paymentMethod: string;
  reference?: string | null;
}

/**
 * pdf-lib standard fonts WinAnsi support karte hain -> ₹ glyph nahi.
 * Isliye "INR" prefix use kar rahe hain (production-safe).
 */
export async function buildReceiptPdf(input: ReceiptPdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const dark = rgb(0.09, 0.09, 0.11);
  const muted = rgb(0.45, 0.45, 0.5);
  const accent = rgb(0.39, 0.4, 0.95);
  const left = 48;
  let y = 790;

  const text = (value: string, x: number, size = 10, f = font, color = dark) =>
    page.drawText(value, { x, y, size, font: f, color });

  text(BUSINESS.name, left, 20, bold, accent);
  y -= 16;
  text(BUSINESS.legalName, left, 9, font, muted);
  y -= 12;
  text(BUSINESS.address, left, 9, font, muted);
  y -= 12;
  text(`${BUSINESS.email}  |  ${BUSINESS.phone}`, left, 9, font, muted);
  if (BUSINESS.gstin) {
    y -= 12;
    text(`GSTIN: ${BUSINESS.gstin}`, left, 9, font, muted);
  }

  text("PAYMENT RECEIPT", 380, 14, bold, dark);
  page.drawText(`No: ${input.receiptNumber}`, { x: 380, y: y + 24, size: 9, font, color: muted });
  page.drawText(`Date: ${formatDate(input.issuedAt)}`, { x: 380, y: y + 12, size: 9, font, color: muted });

  y -= 30;
  page.drawLine({ start: { x: left, y }, end: { x: 547, y }, thickness: 1, color: rgb(0.85, 0.85, 0.9) });

  y -= 24;
  text("BILLED TO", left, 8, bold, muted);
  text("INVOICE", 380, 8, bold, muted);
  y -= 14;
  text(input.client.companyName, left, 11, bold);
  page.drawText(input.invoiceNumber, { x: 380, y, size: 10, font, color: dark });
  y -= 13;
  if (input.client.contactPerson) { text(input.client.contactPerson, left, 9, font, muted); y -= 12; }
  page.drawText(`Invoice date: ${formatDate(input.invoiceDate)}`, { x: 380, y: y + 1, size: 9, font, color: muted });
  text(input.client.email, left, 9, font, muted); y -= 12;
  if (input.client.phone) { text(input.client.phone, left, 9, font, muted); y -= 12; }
  if (input.client.gstin) { text(`GSTIN: ${input.client.gstin}`, left, 9, font, muted); y -= 12; }

  y -= 14;
  page.drawRectangle({ x: left, y: y - 6, width: 499, height: 22, color: rgb(0.95, 0.95, 0.98) });
  text("DESCRIPTION", left + 6, 8, bold, muted);
  text("QTY", 330, 8, bold, muted);
  text("RATE", 380, 8, bold, muted);
  text("AMOUNT", 470, 8, bold, muted);
  y -= 24;

  for (const item of input.items) {
    const desc = item.description.length > 58 ? `${item.description.slice(0, 55)}...` : item.description;
    text(desc, left + 6, 9);
    text(String(item.quantity), 332, 9);
    text(formatMoneyPlain(item.unitPrice), 372, 9);
    text(formatMoneyPlain(item.amount), 462, 9);
    y -= 16;
    if (y < 180) break; // single-page guard
  }

  y -= 8;
  page.drawLine({ start: { x: left, y }, end: { x: 547, y }, thickness: 1, color: rgb(0.9, 0.9, 0.93) });
  y -= 20;

  const row = (label: string, value: string, isBold = false) => {
    page.drawText(label, { x: 340, y, size: 10, font: isBold ? bold : font, color: muted });
    page.drawText(value, { x: 462, y, size: 10, font: isBold ? bold : font, color: dark });
    y -= 15;
  };

  row("Subtotal", formatMoneyPlain(input.subtotal));
  row(`GST (${input.taxRate}%)`, formatMoneyPlain(input.taxAmount));
  row("Invoice Total", formatMoneyPlain(input.totalAmount), true);
  row("Received Now", formatMoneyPlain(input.paidNow), true);
  row("Total Received", formatMoneyPlain(input.amountPaid));
  row("Balance Due", formatMoneyPlain(Math.max(0, input.totalAmount - input.amountPaid)), true);

  y -= 10;
  text(`Payment mode: ${input.paymentMethod}`, left, 9, font, muted);
  y -= 12;
  if (input.reference) { text(`Reference: ${input.reference}`, left, 9, font, muted); y -= 12; }

  page.drawText(BUSINESS.tagline, { x: left, y: 70, size: 9, font: bold, color: accent });
  page.drawText("This is a computer generated receipt and does not require a signature.", {
    x: left, y: 56, size: 8, font, color: muted,
  });
  page.drawText(BUSINESS.website, { x: left, y: 44, size: 8, font, color: muted });

  return pdf.save();
}