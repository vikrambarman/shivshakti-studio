"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveBar } from "./save-bar";
import { emailSettingsSchema, type EmailSettingsInput } from "@/server/validations/settings";
import { saveEmailSettingsAction } from "@/server/actions/settings";
import type { SettingsSchema } from "@/lib/settings";

export function EmailForm({ initial }: { initial: SettingsSchema }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit } = useForm<EmailSettingsInput>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      emailFromAddress: initial.emailFromAddress,
      emailFromName: initial.emailFromName,
      invoiceEmailSubject: initial.invoiceEmailSubject,
      receiptEmailSubject: initial.receiptEmailSubject,
    },
  });

  async function onSubmit(data: EmailSettingsInput) {
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await saveEmailSettingsAction(data);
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
        <h3 className="text-lg font-semibold text-white">Email Configuration</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">From Address</Label>
            <Input type="email" {...register("emailFromAddress")} className="border-white/10 bg-white/5 text-white" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-white/60">From Name</Label>
            <Input {...register("emailFromName")} className="border-white/10 bg-white/5 text-white" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-white/60">Invoice Email Subject</Label>
          <Input {...register("invoiceEmailSubject")} className="border-white/10 bg-white/5 text-white" />
          <p className="text-[11px] text-white/30">Variables: {"{invoiceNumber}"}, {"{amount}"}, {"{clientName}"}</p>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-white/60">Receipt Email Subject</Label>
          <Input {...register("receiptEmailSubject")} className="border-white/10 bg-white/5 text-white" />
          <p className="text-[11px] text-white/30">Variables: {"{receiptNumber}"}, {"{amount}"}, {"{invoiceNumber}"}</p>
        </div>
      </div>
      <SaveBar saving={saving} message={message} error={error} onSave={() => handleSubmit(onSubmit)()} />
    </form>
  );
}