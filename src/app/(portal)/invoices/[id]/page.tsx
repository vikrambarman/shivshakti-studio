import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { InvoiceDetail } from "@/components/billing/invoice-detail";
import { PayInvoiceButton } from "@/components/billing/pay-invoice-button";

export default async function ClientInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "CLIENT" || !session.user.clientId) redirect("/dashboard");

  const invoice = await db.invoice.findFirst({
    where: { id, clientId: session.user.clientId }, // ownership enforced
    include: {
      client: true,
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      receipts: { orderBy: { issuedAt: "desc" } },
    },
  });
  if (!invoice) notFound();

  const due = Math.max(0, invoice.totalAmount - invoice.amountPaid);

  return (
    <DashboardShell>
      <div className="page-transition mx-auto max-w-4xl space-y-6">
        <h1 className="text-3xl font-bold text-white">Invoice</h1>

        {due > 0 && invoice.status !== "CANCELLED" && (
          <div className="glass-card rounded-xl border-amber-500/20 bg-amber-500/5 p-6">
            <PayInvoiceButton invoiceId={invoice.id} amountDue={due} />
          </div>
        )}

        <InvoiceDetail
          invoice={invoice}
          items={invoice.items}
          payments={invoice.payments}
          hasReceipt={invoice.receipts.length > 0}
        />
      </div>
    </DashboardShell>
  );
}