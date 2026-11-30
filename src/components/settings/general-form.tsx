"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveBar } from "./save-bar";
import { generalSettingsSchema, type GeneralSettingsInput } from "@/server/validations/settings";
import { saveGeneralSettingsAction } from "@/server/actions/settings";
import type { SettingsSchema } from "@/lib/settings";

export function GeneralForm({ initial }: { initial: SettingsSchema }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit } = useForm<GeneralSettingsInput>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
      businessName: initial.businessName,
      businessLegalName: initial.businessLegalName,
      businessEmail: initial.businessEmail,
      businessPhone: initial.businessPhone,
      businessAddress: initial.businessAddress,
      businessGstin: initial.businessGstin,
      businessState: initial.businessState,
      businessStateCode: initial.businessStateCode,
      businessWebsite: initial.businessWebsite,
    },
  });

  async function onSubmit(data: GeneralSettingsInput) {
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await saveGeneralSettingsAction(data);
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
        <h3 className="text-lg font-semibold text-white">Business Identity</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Display Name"><Input {...register("businessName")} className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="Legal Name (GST)"><Input {...register("businessLegalName")} className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="Email"><Input type="email" {...register("businessEmail")} className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="Phone"><Input {...register("businessPhone")} className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="GSTIN"><Input {...register("businessGstin")} placeholder="22AAAAA0000A1Z5" className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="Website"><Input {...register("businessWebsite")} placeholder="https://..." className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="State"><Input {...register("businessState")} className="border-white/10 bg-white/5 text-white" /></Field>
          <Field label="State Code"><Input {...register("businessStateCode")} className="border-white/10 bg-white/5 text-white" /></Field>
        </div>
        <Field label="Address">
          <textarea {...register("businessAddress")} rows={2} className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white" />
        </Field>
      </div>
      <SaveBar saving={saving} message={message} error={error} onSave={() => handleSubmit(onSubmit)()} />
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-white/60">{label}</Label>
      {children}
    </div>
  );
}