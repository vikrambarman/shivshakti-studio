"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { formatMoney, computeTotals } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import {
  createCustomInvoiceAction,
  createInvoiceFromProposalAction,
  createRenewalInvoiceAction,
} from "@/server/actions/billing";

type Tab = "PROPOSAL" | "RENEWAL" | "CUSTOM";

interface Props {
  clients: Array<{ id: string; companyName: string }>;
  proposals: Array<{ id: string; title: string; totalAmount: number; taxRate: number; clientName: string }>;
  subscriptions: Array<{
    id: string;
    clientId: string;
    clientName: string;
    name: string;
    price: number;
    cycle: string;
    expiryDate: string;
  }>;
}

export function CreateInvoiceForm({ clients, proposals, subscriptions }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("PROPOSAL");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Proposal state
  const [proposalId, setProposalId] = useState(proposals[0]?.id ?? "");
  const [mode, setMode] = useState<"FULL" | "ADVANCE">("ADVANCE");
  const [advancePercent, setAdvancePercent] = useState(50);

  // Renewal state
  const [renewClientId, setRenewClientId] = useState(clients[0]?.id ?? "");
  const [selectedSubs, setSelectedSubs] = useState<string[]>([]);

  // Custom state
  const [customClientId, setCustomClientId] = useState(clients[0]?.id ?? "");
  const [items, setItems] = useState([{ description: "", quantity: 1, unitPrice: 0 }]);

  const [taxRate, setTaxRate] = useState(18);
  const [dueDays, setDueDays] = useState(7);
  const [notes, setNotes] = useState("");

  const clientSubs = useMemo(
    () => subscriptions.filter((s) => s.clientId === renewClientId),
    [subscriptions, renewClientId]
  );

  const renewalTotal = useMemo(
    () =>
      computeTotals(
        clientSubs.filter((s) => selectedSubs.includes(s.id)).map((s) => ({ quantity: 1, unitPrice: s.price })),
        taxRate
      ),
    [clientSubs, selectedSubs, taxRate]
  );

  const customTotals = useMemo(() => computeTotals(items, taxRate), [items, taxRate]);

  async function submit() {
    setBusy(true);
    setError(null);

    const res =
      tab === "PROPOSAL"
        ? await createInvoiceFromProposalAction({ proposalId, mode, advancePercent, taxRate, dueDays, notes: notes || undefined })
        : tab === "RENEWAL"
          ? await createRenewalInvoiceAction({ clientId: renewClientId, subscriptionIds: selectedSubs, taxRate, dueDays })
          : await createCustomInvoiceAction({ clientId: customClientId, items, taxRate, dueDays, notes: notes || undefined });

    setBusy(false);
    if (res.success && res.data) {
      router.push(`/billing/${res.data.invoiceId}`);
      router.refresh();
    } else {
      setError(res.success ? "Failed" : res.error);
    }
  }

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "PROPOSAL", label: "From Proposal" },
    { key: "RENEWAL", label: "Service Renewal" },
    { key: "CUSTOM", label: "Custom Items" },
  ];

  return (
    <div className="glass-card space-y-6 rounded-xl border-white/10 bg-white/5 p-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              tab === t.key ? "gradient-button text-white" : "border border-white/10 text-white/60 hover:bg-white/5"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "PROPOSAL" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Approved proposal</Label>
            <select
              value={proposalId}
              onChange={(e) => setProposalId(e.target.value)}
              className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white"
            >
              {proposals.length === 0 && <option value="">No approved proposals</option>}
              {proposals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.clientName} — {p.title} ({formatMoney(p.totalAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Payment mode</Label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as "FULL" | "ADVANCE")}
                className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white"
              >
                <option value="ADVANCE">Advance %</option>
                <option value="FULL">Full amount</option>
              </select>
            </div>
            {mode === "ADVANCE" && (
              <div className="space-y-2">
                <Label>Advance %</Label>
                <Input
                  type="number"
                  value={advancePercent}
                  onChange={(e) => setAdvancePercent(Number(e.target.value))}
                  className="border-white/10 bg-white/5 text-white"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "RENEWAL" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <select
              value={renewClientId}
              onChange={(e) => {
                setRenewClientId(e.target.value);
                setSelectedSubs([]);
              }}
              className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {clientSubs.length === 0 && <p className="text-sm text-white/50">Is client ki koi active service nahi hai.</p>}
            {clientSubs.map((s) => (
              <label
                key={s.id}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm"
              >
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedSubs.includes(s.id)}
                    onChange={(e) =>
                      setSelectedSubs((prev) =>
                        e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)
                      )
                    }
                  />
                  <span className="text-white">
                    {s.name}
                    <span className="ml-2 text-[11px] text-white/40">
                      {s.cycle} · expires {formatDate(s.expiryDate)}
                    </span>
                  </span>
                </span>
                <span className="text-white/70">{formatMoney(s.price)}</span>
              </label>
            ))}
          </div>

          {selectedSubs.length > 0 && (
            <p className="text-sm text-indigo-300">
              Consolidated total: <b>{formatMoney(renewalTotal.totalAmount)}</b> (incl. GST)
            </p>
          )}
        </div>
      )}

      {tab === "CUSTOM" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <select
              value={customClientId}
              onChange={(e) => setCustomClientId(e.target.value)}
              className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName}</option>
              ))}
            </select>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_80px_120px_40px]">
              <Input
                placeholder="Description"
                value={item.description}
                onChange={(e) =>
                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))
                }
                className="border-white/10 bg-white/5 text-white"
              />
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) =>
                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: Number(e.target.value) } : it)))
                }
                className="border-white/10 bg-white/5 text-white"
              />
              <Input
                type="number"
                value={item.unitPrice}
                onChange={(e) =>
                  setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, unitPrice: Number(e.target.value) } : it)))
                }
                className="border-white/10 bg-white/5 text-white"
              />
              <button
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-red-400 hover:text-red-300"
                type="button"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-white/15 text-white hover:bg-white/10"
            onClick={() => setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 0 }])}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add item
          </Button>
          <p className="text-sm text-indigo-300">Total: <b>{formatMoney(customTotals.totalAmount)}</b></p>
        </div>
      )}

      <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>GST %</Label>
          <Input type="number" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="border-white/10 bg-white/5 text-white" />
        </div>
        <div className="space-y-2">
          <Label>Due in (days)</Label>
          <Input type="number" value={dueDays} onChange={(e) => setDueDays(Number(e.target.value))} className="border-white/10 bg-white/5 text-white" />
        </div>
        <div className="space-y-2">
          <Label>Notes</Label>
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} className="border-white/10 bg-white/5 text-white" />
        </div>
      </div>

      {error && <p className="text-sm text-red-300">{error}</p>}

      <div className="flex justify-end gap-3">
        <Button variant="outline" className="border-white/15 text-white" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button className="gradient-button text-white" disabled={busy} onClick={submit}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create Invoice
        </Button>
      </div>
    </div>
  );
}