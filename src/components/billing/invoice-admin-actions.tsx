"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, RefreshCw, Ban, IndianRupee } from "lucide-react";
import {
  cancelInvoiceAction,
  markInvoicePaidOfflineAction,
  sendInvoiceEmailAction,
  syncInvoicePaymentAction,
} from "@/server/actions/billing";
import { formatMoney } from "@/lib/money";

export function InvoiceAdminActions({
  invoiceId,
  amountDue,
  isPaid,
  isCancelled,
  canCancel,
}: {
  invoiceId: string;
  amountDue: number;
  isPaid: boolean;
  isCancelled: boolean;
  canCancel: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [offlineAmount, setOfflineAmount] = useState(String(amountDue));
  const [offlineMethod, setOfflineMethod] = useState<"CASH" | "BANK_TRANSFER" | "CHEQUE" | "UPI">("CASH");
  const [reference, setReference] = useState("");

  async function run(key: string, fn: () => Promise<{ success: boolean; message?: string; error?: string }>) {
    setBusy(key);
    setMsg(null);
    const res = await fn();
    setBusy(null);
    setMsg(res.success ? { type: "ok", text: res.message || "Done" } : { type: "err", text: res.error || "Failed" });
    router.refresh();
  }

  return (
    <div className="glass-card space-y-4 rounded-xl border-white/10 bg-white/5 p-6">
      <h3 className="text-sm font-semibold text-white">Admin Actions</h3>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          className="border-white/15 text-white hover:bg-white/10"
          disabled={!!busy}
          onClick={() => run("sync", () => syncInvoicePaymentAction(invoiceId))}
        >
          {busy === "sync" ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-1.5 h-3.5 w-3.5" />}
          Verify with Cashfree
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="border-white/15 text-white hover:bg-white/10"
          disabled={!!busy || isCancelled}
          onClick={() => run("email", () => sendInvoiceEmailAction(invoiceId))}
        >
          {busy === "email" ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Mail className="mr-1.5 h-3.5 w-3.5" />}
          Email invoice
        </Button>

        {canCancel && !isPaid && !isCancelled && (
          <Button
            variant="outline"
            size="sm"
            className="border-red-500/30 text-red-300 hover:bg-red-500/10"
            disabled={!!busy}
            onClick={() => {
              if (confirm("Cancel this invoice?")) run("cancel", () => cancelInvoiceAction(invoiceId));
            }}
          >
            <Ban className="mr-1.5 h-3.5 w-3.5" /> Cancel
          </Button>
        )}
      </div>

      {!isPaid && !isCancelled && (
        <div className="space-y-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
          <p className="text-xs font-semibold text-emerald-300">
            Record offline payment (due {formatMoney(amountDue)})
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs text-white/60">Amount</Label>
              <Input
                type="number"
                value={offlineAmount}
                onChange={(e) => setOfflineAmount(e.target.value)}
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-white/60">Method</Label>
              <select
                value={offlineMethod}
                onChange={(e) => setOfflineMethod(e.target.value as typeof offlineMethod)}
                className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white"
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI (direct)</option>
                <option value="BANK_TRANSFER">Bank transfer</option>
                <option value="CHEQUE">Cheque</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-white/60">Reference</Label>
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Txn id / remark"
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
          </div>
          <Button
            size="sm"
            className="gradient-button text-white"
            disabled={!!busy}
            onClick={() =>
              run("offline", () =>
                markInvoicePaidOfflineAction({
                  invoiceId,
                  amount: Number(offlineAmount),
                  method: offlineMethod,
                  reference: reference || undefined,
                })
              )
            }
          >
            {busy === "offline" ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <IndianRupee className="mr-1.5 h-3.5 w-3.5" />}
            Record payment
          </Button>
        </div>
      )}

      {msg && (
        <p className={`text-xs ${msg.type === "ok" ? "text-emerald-300" : "text-red-300"}`}>{msg.text}</p>
      )}
    </div>
  );
}