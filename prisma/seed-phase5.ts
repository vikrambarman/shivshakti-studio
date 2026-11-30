import { PrismaClient, BillingCycle } from "@prisma/client";
import { addDays, addMonths } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const client = await prisma.client.findUnique({ where: { email: "testclient@example.com" } });
  if (!client) throw new Error("Run base seed first: npx prisma db seed");

  const services = await prisma.masterService.findMany();
  const now = new Date();

  const plan: Array<{ match: string; expiry: Date; meta: Record<string, string> }> = [
    { match: "Domain", expiry: addDays(now, 12), meta: { domain: "testbusiness.in", registrar: "Hostinger" } },
    { match: "VPS", expiry: addDays(now, 3), meta: { ip: "103.21.x.x", plan: "KVM 2" } },
    { match: "AMC", expiry: addMonths(now, 1), meta: { scope: "Content + security updates" } },
  ];

  for (const p of plan) {
    const svc = services.find((s) => s.name.toLowerCase().includes(p.match.toLowerCase()));
    if (!svc) continue;

    const exists = await prisma.clientSubscription.findFirst({
      where: { clientId: client.id, masterServiceId: svc.id },
    });
    if (exists) continue;

    await prisma.clientSubscription.create({
      data: {
        clientId: client.id,
        masterServiceId: svc.id,
        startDate: addMonths(now, -11),
        expiryDate: p.expiry,
        isActive: true,
        autoRenew: true,
        metaData: p.meta,
      },
    });
  }

  // Approved proposal for invoice testing
  const existingProposal = await prisma.proposal.findFirst({ where: { clientId: client.id } });
  if (!existingProposal) {
    const subtotal = 25000;
    const taxAmount = subtotal * 0.18;
    await prisma.proposal.create({
      data: {
        clientId: client.id,
        title: "Business Website + Admin Panel",
        status: "APPROVED",
        subtotal,
        taxRate: 18,
        taxAmount,
        totalAmount: subtotal + taxAmount,
        timelineDays: 21,
        notes: "50% advance, 50% on delivery. 1 year free AMC.",
        lineItems: [
          { name: "UI/UX + Next.js Website", quantity: 1, unitPrice: 18000, total: 18000 },
          { name: "Admin Panel + Database", quantity: 1, unitPrice: 7000, total: 7000 },
        ],
      },
    });
  }

  console.log("✅ Phase 5 seed done: subscriptions + approved proposal ready");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());