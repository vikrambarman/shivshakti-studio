import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreateInvoiceForm } from "@/components/billing/create-invoice-form";

export default async function NewInvoicePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect("/invoices");

  const [clients, proposals, subscriptions] = await Promise.all([
    db.client.findMany({ select: { id: true, companyName: true }, orderBy: { companyName: "asc" } }),
    db.proposal.findMany({
      where: { status: "APPROVED" },
      select: { id: true, title: true, totalAmount: true, taxRate: true, client: { select: { companyName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.clientSubscription.findMany({
      where: { isActive: true },
      select: {
        id: true,
        clientId: true,
        expiryDate: true,
        customPrice: true,
        client: { select: { companyName: true } },
        masterService: { select: { name: true, basePrice: true, billingCycle: true } },
      },
      orderBy: { expiryDate: "asc" },
    }),
  ]);

  return (
    <DashboardShell>
      <div className="page-transition mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">New Invoice</h1>
          <p className="text-white/60">Proposal se, service renewal se, ya custom items se invoice banayein.</p>
        </div>
        <CreateInvoiceForm
          clients={clients}
          proposals={proposals.map((p) => ({
            id: p.id,
            title: p.title,
            totalAmount: p.totalAmount,
            taxRate: p.taxRate,
            clientName: p.client.companyName,
          }))}
          subscriptions={subscriptions.map((s) => ({
            id: s.id,
            clientId: s.clientId,
            clientName: s.client.companyName,
            name: s.masterService.name,
            price: s.customPrice ?? s.masterService.basePrice,
            cycle: s.masterService.billingCycle,
            expiryDate: s.expiryDate.toISOString(),
          }))}
        />
      </div>
    </DashboardShell>
  );
}