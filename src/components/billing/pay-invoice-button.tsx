"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { load } from "@cashfreepayments/cashfree-js";
import { Button } from "@/components/ui/button";
import { CreditCard, Loader2, RefreshCw } from "lucide-react";
import { startInvoicePaymentAction, syncInvoicePaymentAction } from "@/server/actions/billing";
import { formatMoney } from "@/lib/money";

interface Props {
  invoiceId: string;
  amountDue: number;
  disabled?: boolean;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function PayInvoiceButton({ invoiceId, amountDue, disabled }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function verifyWithRetry(attempts = 4) {
    setVerifying(true);
    for (let i = 0; i < attempts; i++) {
      const res = await syncInvoicePaymentAction(invoiceId);
      if (res.success && (res.data?.status === "SETTLED" || res.data?.status === "DUPLICATE" || res.data?.status === "PARTIAL")) {
        break;
      }
      await sleep(1500 * (i + 1));
    }
    setVerifying(false);
    startTransition(() => router.refresh());
  }

  async function handlePay() {
    setError(null);
    setLoading(true);
    try {
      const res = await startInvoicePaymentAction(invoiceId);
      if (!res.success || !res.data) {
        setError(res.success ? "Unable to start payment" : res.error);
        await verifyWithRetry(1); // ALREADY_PAID case
        return;
      }

      const cashfree = await load({ mode: res.data.mode });
      if (!cashfree) {
        setError("Payment SDK load nahi hua. Page refresh karein.");
        return;
      }

      const result = await cashfree.checkout({
        paymentSessionId: res.data.paymentSessionId,
        redirectTarget: "_modal",
      });

      if (result?.error) {
        setError(result.error.message || "Payment failed or cancelled");
      }
      // Success/drop dono case me server verify (webhook authoritative hai)
      await verifyWithRetry();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        onClick={handlePay}
        disabled={disabled || loading || verifying || amountDue < 1}
        className="gradient-button w-full text-white sm:w-auto"
      >
        {loading || verifying ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {verifying ? "Verifying payment…" : "Opening checkout…"}
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            Pay {formatMoney(amountDue)}
          </>
        )}
      </Button>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          <span className="flex-1">{error}</span>
          <button onClick={() => verifyWithRetry(2)} className="flex items-center gap-1 underline">
            <RefreshCw className="h-3 w-3" /> Re-check
          </button>
        </div>
      )}
      <p className="text-[11px] text-white/40">
        UPI · Cards · Netbanking — secured by Cashfree. Payment confirm hone me 5–10 sec lag sakte hain.
      </p>
    </div>
  );
}