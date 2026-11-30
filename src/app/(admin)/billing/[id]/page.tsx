import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { InvoiceDetail } from "@/components/billing/invoice-detail";
import { InvoiceAdminActions } from "@/components/billing/invoice-admin-actions";
import { PayInvoiceButton } from "@/components/billing/pay-invoice-button";

export default async function AdminInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect(`/invoices/${id}`);

  const invoice = await db.invoice.findUnique({
    where: { id },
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
        <h1 className="text-3xl font-bold text-white">Invoice Detail</h1>

        <InvoiceDetail
          invoice={invoice}
          items={invoice.items}
          payments={invoice.payments}
          hasReceipt={invoice.receipts.length > 0}
        />

        {due > 0 && invoice.status !== "CANCELLED" && (
          <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
            <p className="mb-3 text-sm text-white/60">Client ke behalf par online payment link kholna ho to:</p>
            <PayInvoiceButton invoiceId={invoice.id} amountDue={due} />
          </div>
        )}

        {session.user.role !== "DEVELOPER" && (
          <InvoiceAdminActions
            invoiceId={invoice.id}
            amountDue={due}
            isPaid={invoice.status === "PAID"}
            isCancelled={invoice.status === "CANCELLED"}
            canCancel={session.user.role === "ADMIN" && invoice.amountPaid === 0}
          />
        )}
      </div>
    </DashboardShell>
  );
}