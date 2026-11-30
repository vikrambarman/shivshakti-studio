import type { Prisma } from "@prisma/client";

/** India FY: April -> March */
export function financialYearKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-based
  const startYear = month >= 3 ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

async function nextValue(tx: Prisma.TransactionClient, key: string): Promise<number> {
  const counter = await tx.counter.upsert({
    where: { id: key },
    create: { id: key, value: 1 },
    update: { value: { increment: 1 } },
    select: { value: true },
  });
  return counter.value;
}

export async function nextInvoiceNumber(tx: Prisma.TransactionClient): Promise<string> {
  const fy = financialYearKey();
  const seq = await nextValue(tx, `INVOICE:${fy}`);
  return `SS/${fy}/${String(seq).padStart(4, "0")}`;
}

export async function nextReceiptNumber(tx: Prisma.TransactionClient): Promise<string> {
  const fy = financialYearKey();
  const seq = await nextValue(tx, `RECEIPT:${fy}`);
  return `RC/${fy}/${String(seq).padStart(4, "0")}`;
}