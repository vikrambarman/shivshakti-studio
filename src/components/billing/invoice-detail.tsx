import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { InvoiceStatusBadge } from "./invoice-status-badge";
import { Download, Receipt as ReceiptIcon } from "lucide-react";

interface Item {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  periodStart: Date | null;
  periodEnd: Date | null;
}
interface PaymentRow {
  id: string;
  amount: number;
  status: string;
  method: string;
  createdAt: Date;
  gatewayReference: string | null;
  cashfreePaymentId: string | null;
  errorDescription: string | null;
}

export function InvoiceDetail({
  invoice,
  items,
  payments,
  hasReceipt,
}: {
  invoice: {
    invoiceNumber: string;
    status: Parameters<typeof InvoiceStatusBadge>[0]["status"];
    issuedAt: Date;
    dueDate: Date | null;
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    totalAmount: number;
    amountPaid: number;
    notes: string | null;
    id: string;
    client: { companyName: string; email: string; phone: string; gstin: string | null };
  };
  items: Item[];
  payments: PaymentRow[];
  hasReceipt: boolean;
}) {
  const due = Math.max(0, invoice.totalAmount - invoice.amountPaid);

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-white/40">Invoice</p>
            <h2 className="text-xl font-bold text-white">{invoice.invoiceNumber}</h2>
            <p className="mt-1 text-sm text-white/60">{invoice.client.companyName}</p>
            <p className="text-xs text-white/40">{invoice.client.email} · {invoice.client.phone}</p>
            {invoice.client.gstin && <p className="text-xs text-white/40">GSTIN: {invoice.client.gstin}</p>}
          </div>
          <div className="text-right">
            <InvoiceStatusBadge status={invoice.status} />
            <p className="mt-2 text-xs text-white/40">Issued: {formatDate(invoice.issuedAt)}</p>
            {invoice.dueDate && <p className="text-xs text-white/40">Due: {formatDate(invoice.dueDate)}</p>}
            {hasReceipt && (
              <a
                href={`/api/invoices/${invoice.id}/receipt`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" /> Receipt PDF
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-white/60">
              <tr>
                <th className="pb-3">Description</th>
                <th className="pb-3 text-center">Qty</th>
                <th className="pb-3 text-right">Rate</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 text-white">
                    {item.description}
                    {item.periodStart && item.periodEnd && (
                      <div className="text-[11px] text-white/40">
                        Period: {formatDate(item.periodStart)} → {formatDate(item.periodEnd)}
                      </div>
                    )}
                  </td>
                  <td className="py-3 text-center text-white/70">{item.quantity}</td>
                  <td className="py-3 text-right text-white/70">{formatMoney(item.unitPrice)}</td>
                  <td className="py-3 text-right font-medium text-white">{formatMoney(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col items-end gap-1.5 border-t border-white/10 pt-4 text-sm">
          <Row label="Subtotal" value={formatMoney(invoice.subtotal)} />
          <Row label={`GST (${invoice.taxRate}%)`} value={formatMoney(invoice.taxAmount)} />
          <Row label="Total" value={formatMoney(invoice.totalAmount)} bold />
          <Row label="Received" value={formatMoney(invoice.amountPaid)} />
          <div className="mt-1 flex w-full max-w-xs justify-between border-t border-white/10 pt-2 text-base font-bold">
            <span className="gradient-text">Balance Due</span>
            <span className="gradient-text">{formatMoney(due)}</span>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-white/60">
            {invoice.notes}
          </div>
        )}
      </div>

      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
        <div className="mb-4 flex items-center gap-2">
          <ReceiptIcon className="h-4 w-4 text-white/60" />
          <h3 className="text-sm font-semibold text-white">Payment Activity</h3>
        </div>
        {payments.length === 0 ? (
          <p className="text-sm text-white/50">No payment attempts yet.</p>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"
              >
                <div>
                  <span className={p.status === "SUCCESS" ? "text-emerald-300" : "text-white/60"}>
                    {p.status}
                  </span>
                  <span className="ml-2 text-white/40">{p.method}</span>
                  {p.errorDescription && <span className="ml-2 text-red-300">{p.errorDescription}</span>}
                </div>
                <div className="text-white/50">
                  {formatMoney(p.amount)} · {formatDate(p.createdAt)}
                  {(p.gatewayReference || p.cashfreePaymentId) && (
                    <span className="ml-2 text-white/30">
                      ref: {p.gatewayReference || p.cashfreePaymentId}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex w-full max-w-xs justify-between ${bold ? "font-semibold text-white" : "text-white/70"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}