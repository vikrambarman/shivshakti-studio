"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveBar } from "./save-bar";
import { notificationSettingsSchema, type NotificationSettingsInput } from "@/server/validations/settings";
import { saveNotificationSettingsAction } from "@/server/actions/settings";
import type { SettingsSchema } from "@/lib/settings";

export function NotificationsForm({ initial }: { initial: SettingsSchema }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit } = useForm<NotificationSettingsInput>({
    resolver: zodResolver(notificationSettingsSchema),
    defaultValues: {
      renewalReminderDays: initial.renewalReminderDays,
      enableEmailNotifications: initial.enableEmailNotifications,
    },
  });

  async function onSubmit(data: NotificationSettingsInput) {
    setSaving(true);
    setError(null);
    setMessage(null);
    const res = await saveNotificationSettingsAction(data);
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
        <h3 className="text-lg font-semibold text-white">Renewal Reminders</h3>
        <div className="space-y-1.5">
          <Label className="text-xs text-white/60">Reminder stages (days before expiry, comma-separated)</Label>
          <Input {...register("renewalReminderDays")} className="border-white/10 bg-white/5 text-white" />
          <p className="text-[11px] text-white/30">Example: 30,15,5,0</p>
        </div>
        <label className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
          <input type="checkbox" {...register("enableEmailNotifications")} className="h-4 w-4" />
          <div>
            <p className="text-sm text-white">Enable email notifications</p>
            <p className="text-[11px] text-white/40">Invoice, receipt, renewal reminders</p>
          </div>
        </label>
      </div>
      <SaveBar saving={saving} message={message} error={error} onSave={() => handleSubmit(onSubmit)()} />
    </form>
  );
}