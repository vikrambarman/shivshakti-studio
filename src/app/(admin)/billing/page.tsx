import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { InvoiceStatusBadge } from "@/components/billing/invoice-status-badge";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Clock, AlertTriangle, Wallet } from "lucide-react";
import type { InvoiceStatus } from "@prisma/client";

const FILTERS: Array<{ key: string; label: string }> = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "PARTIALLY_PAID", label: "Partial" },
  { key: "PAID", label: "Paid" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "CLIENT") redirect("/invoices");

  const { status } = await searchParams;
  const filter = (status?.toUpperCase() || "ALL") as InvoiceStatus | "ALL";

  const [invoices, collected, pendingAgg, overdueCount] = await Promise.all([
    db.invoice.findMany({
      where: filter === "ALL" ? {} : { status: filter },
      include: { client: { select: { companyName: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.invoice.aggregate({ _sum: { amountPaid: true }, where: { status: { in: ["PAID", "PARTIALLY_PAID"] } } }),
    db.invoice.aggregate({
      _sum: { totalAmount: true, amountPaid: true },
      where: { status: { in: ["PENDING", "PARTIALLY_PAID"] } },
    }),
    db.invoice.count({
      where: { status: { in: ["PENDING", "PARTIALLY_PAID"] }, dueDate: { lt: new Date() } },
    }),
  ]);

  const pendingAmount =
    (pendingAgg._sum.totalAmount ?? 0) - (pendingAgg._sum.amountPaid ?? 0);

  const stats = [
    { label: "Total Collected", value: formatMoney(collected._sum.amountPaid ?? 0), icon: Wallet, tone: "text-emerald-400" },
    { label: "Outstanding", value: formatMoney(pendingAmount), icon: Clock, tone: "text-amber-400" },
    { label: "Overdue Invoices", value: String(overdueCount), icon: AlertTriangle, tone: "text-red-400" },
    { label: "Invoices", value: String(invoices.length), icon: TrendingUp, tone: "text-indigo-400" },
  ];

  return (
    <DashboardShell>
      <div className="page-transition space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-white">Billing</h1>
            <p className="text-white/60">Invoices, collections aur renewals — sab ek jagah.</p>
          </div>
          <Link href="/billing/new">
            <Button className="gradient-button text-white">
              <Plus className="mr-2 h-4 w-4" /> New Invoice
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="glass-card glass-card-hover rounded-xl border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-white/60">{s.label}</p>
                <s.icon className={`h-4 w-4 ${s.tone}`} />
              </div>
              <p className="mt-2 text-xl font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={f.key === "ALL" ? "/billing" : `/billing?status=${f.key}`}
              className={`rounded-lg border px-3 py-1.5 text-xs ${
                filter === f.key
                  ? "border-primary/40 bg-primary/15 text-white"
                  : "border-white/10 text-white/60 hover:bg-white/5"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>

        <div className="glass-card overflow-x-auto rounded-xl border-white/10 bg-white/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-white/60">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Client</th>
                <th className="px-5 py-3">Issued</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Balance</th>
                <th className="px-5 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/5">
                  <td className="px-5 py-3">
                    <Link href={`/billing/${inv.id}`} className="font-medium text-white hover:text-primary">
                      {inv.invoiceNumber}
                    </Link>
                    <div className="text-[11px] text-white/40">{inv.type.replace("_", " ")}</div>
                  </td>
                  <td className="px-5 py-3 text-white/70">{inv.client.companyName}</td>
                  <td className="px-5 py-3 text-white/50">{formatDate(inv.issuedAt)}</td>
                  <td className="px-5 py-3 text-white/50">{inv.dueDate ? formatDate(inv.dueDate) : "—"}</td>
                  <td className="px-5 py-3 text-right text-white">{formatMoney(inv.totalAmount)}</td>
                  <td className="px-5 py-3 text-right text-amber-300">
                    {formatMoney(Math.max(0, inv.totalAmount - inv.amountPaid))}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <InvoiceStatusBadge status={inv.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && <p className="p-8 text-center text-white/50">No invoices found.</p>}
        </div>
      </div>
    </DashboardShell>
  );
}