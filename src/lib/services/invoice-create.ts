import "server-only";
import { addDays } from "date-fns";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { computeTotals, lineAmount, roundMoney } from "@/lib/money";
import { DEFAULT_DUE_DAYS, DEFAULT_TAX_RATE } from "@/lib/constants/business";
import { nextInvoiceNumber } from "./numbering";
import { addCycle, renewalBaseDate } from "./billing-cycle";
import type { BillingCycle, InvoiceType, Prisma } from "@prisma/client";

interface DraftItem {
  description: string;
  category?: string;
  quantity: number;
  unitPrice: number;
  subscriptionId?: string;
  masterServiceId?: string;
  billingCycle?: BillingCycle;
  periodStart?: Date;
  periodEnd?: Date;
}

async function persistInvoice(params: {
  clientId: string;
  type: InvoiceType;
  items: DraftItem[];
  taxRate: number;
  dueDays: number;
  proposalId?: string;
  projectId?: string;
  notes?: string;
}) {
  const { clientId, type, items, taxRate, dueDays, proposalId, projectId, notes } = params;

  if (items.length === 0) throw new AppError("NO_ITEMS", "Invoice must have at least one item");

  const totals = computeTotals(items, taxRate);
  if (totals.totalAmount < 1) {
    throw new AppError("INVALID_TOTAL", "Invoice total must be at least ₹1");
  }

  return db.$transaction(async (tx) => {
    const invoiceNumber = await nextInvoiceNumber(tx);

    return tx.invoice.create({
      data: {
        invoiceNumber,
        clientId,
        type,
        proposalId,
        projectId,
        notes,
        currency: "INR",
        subtotal: totals.subtotal,
        taxRate: totals.taxRate,
        taxAmount: totals.taxAmount,
        totalAmount: totals.totalAmount,
        dueDate: addDays(new Date(), Math.max(0, dueDays)),
        items: {
          create: items.map((item) => ({
            description: item.description,
            category: item.category,
            quantity: Math.max(1, Math.trunc(item.quantity)),
            unitPrice: roundMoney(item.unitPrice),
            amount: lineAmount(item.quantity, item.unitPrice),
            subscriptionId: item.subscriptionId,
            masterServiceId: item.masterServiceId,
            billingCycle: item.billingCycle ?? "ONE_TIME",
            periodStart: item.periodStart,
            periodEnd: item.periodEnd,
          })),
        },
      },
      include: { items: true, client: true },
    });
  });
}

/** Approved proposal -> invoice (FULL ya ADVANCE%) */
export async function createInvoiceFromProposal(params: {
  proposalId: string;
  mode: "FULL" | "ADVANCE";
  advancePercent?: number;
  taxRate?: number;
  dueDays?: number;
  notes?: string;
}) {
  const proposal = await db.proposal.findUnique({
    where: { id: params.proposalId },
    include: { client: true, invoices: { where: { status: { not: "CANCELLED" } } } },
  });

  if (!proposal) throw new AppError("PROPOSAL_NOT_FOUND", "Proposal not found", 404);
  if (proposal.status !== "APPROVED") {
    throw new AppError("PROPOSAL_NOT_APPROVED", "Only approved proposals can be invoiced");
  }

  const alreadyPaidOrPending = proposal.invoices.some(
    (inv) => inv.status === "PAID" || inv.status === "PENDING" || inv.status === "PARTIALLY_PAID"
  );
  if (alreadyPaidOrPending && params.mode === "FULL") {
    throw new AppError(
      "INVOICE_EXISTS",
      "An active/paid invoice already exists for this proposal. Cancel it first or raise an advance invoice."
    );
  }

  const percent =
    params.mode === "ADVANCE" ? Math.min(Math.max(params.advancePercent ?? 50, 1), 100) : 100;

  // Proposal ka gross total (tax inclusive) -> percentage -> tax reverse-calculated
  const grossTarget = roundMoney((proposal.totalAmount * percent) / 100);
  const taxRate = params.taxRate ?? proposal.taxRate ?? DEFAULT_TAX_RATE;
  const netTarget = roundMoney(grossTarget / (1 + taxRate / 100));

  const project = await db.project.findFirst({
    where: { clientId: proposal.clientId },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

  return persistInvoice({
    clientId: proposal.clientId,
    type: "PROJECT",
    proposalId: proposal.id,
    projectId: project?.id,
    taxRate,
    dueDays: params.dueDays ?? DEFAULT_DUE_DAYS,
    notes:
      params.notes ??
      `${params.mode === "ADVANCE" ? `${percent}% advance` : "Full payment"} — ${proposal.title}`,
    items: [
      {
        description: `${proposal.title}${params.mode === "ADVANCE" ? ` (${percent}% advance)` : ""}`,
        category: "Development",
        quantity: 1,
        unitPrice: netTarget,
        billingCycle: "ONE_TIME",
      },
    ],
  });
}

/** Domain/VPS/AMC -> ek consolidated renewal invoice */
export async function createRenewalInvoice(params: {
  clientId: string;
  subscriptionIds: string[];
  dueDays?: number;
  taxRate?: number;
  notes?: string;
}) {
  if (params.subscriptionIds.length === 0) {
    throw new AppError("NO_SUBSCRIPTIONS", "Select at least one service to renew");
  }

  const subscriptions = await db.clientSubscription.findMany({
    where: { id: { in: params.subscriptionIds }, clientId: params.clientId },
    include: { masterService: true },
  });

  if (subscriptions.length !== params.subscriptionIds.length) {
    throw new AppError("SUBSCRIPTION_MISMATCH", "Some services do not belong to this client", 403);
  }

  // Idempotent UX: same subs ka pending invoice ho to wahi return karo
  const existing = await db.invoice.findFirst({
    where: {
      clientId: params.clientId,
      type: "SUBSCRIPTION_RENEWAL",
      status: { in: ["PENDING", "PARTIALLY_PAID"] },
      items: { some: { subscriptionId: { in: params.subscriptionIds } } },
    },
    include: { items: true, client: true },
    orderBy: { createdAt: "desc" },
  });

  const existingSubIds = new Set(existing?.items.map((i) => i.subscriptionId).filter(Boolean));
  const allCovered =
    existing && params.subscriptionIds.every((id) => existingSubIds.has(id));
  if (existing && allCovered) return existing;

  const now = new Date();
  const items: DraftItem[] = subscriptions.map((sub) => {
    const cycle = sub.masterService.billingCycle;
    const base = renewalBaseDate(sub.expiryDate, now);
    const end = cycle === "ONE_TIME" ? undefined : addCycle(base, cycle);
    const price = sub.customPrice ?? sub.masterService.basePrice;

    return {
      description:
        cycle === "ONE_TIME"
          ? `${sub.masterService.name} (top-up)`
          : `${sub.masterService.name} renewal (${base.toLocaleDateString("en-IN")} → ${end!.toLocaleDateString("en-IN")})`,
      category: sub.masterService.category,
      quantity: 1,
      unitPrice: price,
      subscriptionId: sub.id,
      masterServiceId: sub.masterServiceId,
      billingCycle: cycle,
      periodStart: cycle === "ONE_TIME" ? undefined : base,
      periodEnd: end,
    };
  });

  return persistInvoice({
    clientId: params.clientId,
    type: "SUBSCRIPTION_RENEWAL",
    items,
    taxRate: params.taxRate ?? DEFAULT_TAX_RATE,
    dueDays: params.dueDays ?? DEFAULT_DUE_DAYS,
    notes: params.notes ?? "Service renewal charges",
  });
}

/** Ad-hoc invoice (custom items) */
export async function createCustomInvoice(params: {
  clientId: string;
  items: Array<{ description: string; quantity: number; unitPrice: number; category?: string }>;
  taxRate?: number;
  dueDays?: number;
  notes?: string;
  projectId?: string;
}) {
  const client = await db.client.findUnique({ where: { id: params.clientId }, select: { id: true } });
  if (!client) throw new AppError("CLIENT_NOT_FOUND", "Client not found", 404);

  return persistInvoice({
    clientId: params.clientId,
    type: params.projectId ? "PROJECT" : "MIXED",
    projectId: params.projectId,
    items: params.items.map((i) => ({ ...i, billingCycle: "ONE_TIME" as BillingCycle })),
    taxRate: params.taxRate ?? DEFAULT_TAX_RATE,
    dueDays: params.dueDays ?? DEFAULT_DUE_DAYS,
    notes: params.notes,
  });
}

export type InvoiceWithRelations = Prisma.InvoiceGetPayload<{
  include: { items: true; client: true; payments: true; receipts: true };
}>;