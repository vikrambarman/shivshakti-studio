import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { InvoiceStatusBadge } from "@/components/billing/invoice-status-badge";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";

export default async function ClientInvoicesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "CLIENT" || !session.user.clientId) redirect("/dashboard");

  const invoices = await db.invoice.findMany({
    where: { clientId: session.user.clientId, status: { not: "CANCELLED" } },
    orderBy: { createdAt: "desc" },
  });

  const totalDue = invoices.reduce((sum, i) => sum + Math.max(0, i.totalAmount - i.amountPaid), 0);
  const totalPaid = invoices.reduce((sum, i) => sum + i.amountPaid, 0);

  return (
    <DashboardShell>
      <div className="page-transition space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Invoices & Payments</h1>
          <p className="text-white/60">Aapke saare bills aur receipts ek jagah.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="glass-card rounded-xl border-white/10 bg-white/5 p-5">
            <p className="text-xs text-white/60">Total Paid</p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">{formatMoney(totalPaid)}</p>
          </div>
          <div className="glass-card rounded-xl border-white/10 bg-white/5 p-5">
            <p className="text-xs text-white/60">Balance Due</p>
            <p className="mt-1 text-2xl font-bold text-amber-400">{formatMoney(totalDue)}</p>
          </div>
        </div>

        <div className="glass-card overflow-x-auto rounded-xl border-white/10 bg-white/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-white/60">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Due</th>
                <th className="px-5 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/5">
                  <td className="px-5 py-3">
                    <Link href={`/invoices/${inv.id}`} className="font-medium text-white hover:text-primary">
                      {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-white/50">{formatDate(inv.issuedAt)}</td>
                  <td className="px-5 py-3 text-right text-white">{formatMoney(inv.totalAmount)}</td>
                  <td className="px-5 py-3 text-right text-amber-300">
                    {formatMoney(Math.max(0, inv.totalAmount - inv.amountPaid))}
                  </td>
                  <td className="px-5 py-3 text-center"><InvoiceStatusBadge status={inv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && <p className="p-8 text-center text-white/50">Koi invoice nahi hai.</p>}
        </div>
      </div>
    </DashboardShell>
  );
}