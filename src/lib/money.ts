/**
 * All money math centralized. Float storage + paise-level rounding.
 * Never do arithmetic on amounts directly in components.
 */

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function toPaise(value: number): number {
  return Math.round(roundMoney(value) * 100);
}

export function fromPaise(paise: number): number {
  return roundMoney(paise / 100);
}

export function lineAmount(quantity: number, unitPrice: number): number {
  const qty = Number.isFinite(quantity) ? quantity : 0;
  const price = Number.isFinite(unitPrice) ? unitPrice : 0;
  return fromPaise(toPaise(price) * Math.max(0, Math.trunc(qty)));
}

export function computeTotals(
  items: Array<{ quantity: number; unitPrice: number }>,
  taxRate: number
) {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + toPaise(lineAmount(item.quantity, item.unitPrice)),
    0
  );
  const subtotal = fromPaise(subtotalPaise);
  const safeTaxRate = Math.min(Math.max(taxRate || 0, 0), 100);
  const taxAmount = fromPaise(Math.round(subtotalPaise * (safeTaxRate / 100)));
  const totalAmount = roundMoney(subtotal + taxAmount);

  return { subtotal, taxAmount, totalAmount, taxRate: safeTaxRate };
}

/** 2-decimal INR for invoices/receipts UI */
export function formatMoney(value: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

/** PDF-safe (Standard fonts me ₹ glyph nahi hota) */
export function formatMoneyPlain(value: number): string {
  return `INR ${roundMoney(value).toFixed(2)}`;
}

export function amountsEqual(a: number, b: number): boolean {
  return Math.abs(toPaise(a) - toPaise(b)) <= 1;
}