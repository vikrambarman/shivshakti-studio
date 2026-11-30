"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck, AlertTriangle, Clock } from "lucide-react";
import { formatMoney, computeTotals } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { createRenewalInvoiceAction } from "@/server/actions/billing";

interface Row {
  id: string;
  name: string;
  category: string;
  cycle: string;
  price: number;
  expiryDate: string;
  isActive: boolean;
  health: "ACTIVE" | "DUE_SOON" | "EXPIRED";
  daysLeft: number;
  meta: Record<string, string> | null;
}

const tone = {
  ACTIVE: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  DUE_SOON: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  EXPIRED: "border-red-500/30 bg-red-500/10 text-red-300",
};

export function RenewSubscriptions({ subscriptions }: { subscriptions: Row[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(
    subscriptions.filter((s) => s.health !== "ACTIVE").map((s) => s.id)
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(
    () =>
      computeTotals(
        subscriptions.filter((s) => selected.includes(s.id)).map((s) => ({ quantity: 1, unitPrice: s.price })),
        18
      ),
    [subscriptions, selected]
  );

  async function handleRenew() {
    setBusy(true);
    setError(null);
    const res = await createRenewalInvoiceAction({
      subscriptionIds: selected,
      taxRate: 18,
      dueDays: 3,
    });
    setBusy(false);
    if (res.success && res.data) {
      router.push(`/invoices/${res.data.invoiceId}`);
    } else {
      setError(res.success ? "Failed" : res.error);
    }
  }

  if (subscriptions.length === 0) {
    return (
      <div className="glass-card rounded-xl border-white/10 bg-white/5 p-8 text-center text-white/50">
        Abhi koi managed service active nahi hai.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3">
        {subscriptions.map((s) => (
          <label
            key={s.id}
            className="glass-card flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl border-white/10 bg-white/5 p-4"
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={selected.includes(s.id)}
                onChange={(e) =>
                  setSelected((prev) => (e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)))
                }
              />
              <div>
                <p className="font-medium text-white">{s.name}</p>
                <p className="text-[11px] text-white/40">
                  {s.category} · {s.cycle.replace("_", " ")} · expires {formatDate(s.expiryDate)}
                </p>
                {s.meta && (
                  <p className="mt-1 text-[11px] text-white/30">
                    {Object.entries(s.meta).map(([k, v]) => `${k}: ${v}`).join(" · ")}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tone[s.health]}`}>
                {s.health === "ACTIVE" ? <ShieldCheck className="h-3 w-3" /> : s.health === "DUE_SOON" ? <Clock className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                {s.health === "EXPIRED" ? "EXPIRED" : `${s.daysLeft}d left`}
              </span>
              <span className="text-sm font-semibold text-white">{formatMoney(s.price)}</span>
            </div>
          </label>
        ))}
      </div>

      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-xl border-indigo-500/20 bg-indigo-500/5 p-5">
        <div>
          <p className="text-xs text-white/60">{selected.length} service(s) selected</p>
          <p className="text-xl font-bold text-white">{formatMoney(totals.totalAmount)}</p>
          <p className="text-[11px] text-white/40">GST 18% included · one single payment</p>
        </div>
        <Button className="gradient-button text-white" disabled={busy || selected.length === 0} onClick={handleRenew}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Generate bill & Pay
        </Button>
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}
    </div>
  );
}