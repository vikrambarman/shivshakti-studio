"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveBar } from "./save-bar";
import { billingSettingsSchema, type BillingSettingsInput } from "@/server/validations/settings";
import { saveBillingSettingsAction } from "@/server/actions/settings";
import type { SettingsSchema } from "@/lib/settings";

export function BillingForm({ initial }: { initial: SettingsSchema }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit } = useForm<BillingSettingsInput>({
    resolver: zodResolver(billingSettingsSchema),
    defaultValues: {
      defaultTaxRate: initial.defaultTaxRate,
      defaultDueDays: initial.defaultDueDays,
      invoicePrefix: initial.invoicePrefix,
      receiptPrefix: initial.receiptPrefix,
    },
  });

  async function onSubmit(data: BillingSettingsInput) {
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await saveBillingSettingsAction(data);
    setSaving(false);
    if (res.success) {
      setMessage(res.message ?? "Saved");
      router.refresh();
    } else {
      setError(res.error);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="glass-card space-y-4 rounded-xl border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-semibold text-white">Invoice Defaults</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Default GST Rate (%)</Label>
            <Input type="number" {...register("defaultTaxRate", { valueAsNumber: true })} className="border-white/10 bg-white/5 text-white" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Default Due Days</Label>
            <Input type="number" {...register("defaultDueDays", { valueAsNumber: true })} className="border-white/10 bg-white/5 text-white" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Invoice Number Prefix</Label>
            <Input {...register("invoicePrefix")} placeholder="SS" className="border-white/10 bg-white/5 text-white" />
            <p className="text-[11px] text-white/30">Final format: {`{prefix}/FY/0001`}</p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">Receipt Number Prefix</Label>
            <Input {...register("receiptPrefix")} placeholder="RC" className="border-white/10 bg-white/5 text-white" />
          </div>
        </div>
      </div>
      <SaveBar saving={saving} message={message} error={error} onSave={() => handleSubmit(onSubmit)()} />
    </form>
  );
}