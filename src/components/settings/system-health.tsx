import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Health {
  database: { ok: boolean; latencyMs: number };
  email: { ok: boolean; configured: boolean; provider: string };
  cashfree: { ok: boolean; env: string };
  cron: { ok: boolean; lastRun: Date | null };
}

export function SystemHealth({ health }: { health: Health }) {
  const items = [
    {
      label: "Database (PostgreSQL)",
      ok: health.database.ok,
      detail: health.database.ok ? `Connected · ${health.database.latencyMs}ms` : "Connection failed",
    },
    {
      label: "Email Service",
      ok: health.email.ok,
      detail: health.email.configured
        ? `${health.email.provider} configured`
        : "Not configured (emails will be skipped)",
      warn: !health.email.configured,
    },
    {
      label: "Cashfree Payment Gateway",
      ok: health.cashfree.ok,
      detail: health.cashfree.ok ? `Mode: ${health.cashfree.env}` : "Credentials missing",
    },
    {
      label: "Renewal Reminder Cron",
      ok: health.cron.ok,
      detail: health.cron.lastRun ? `Last run: ${formatDate(health.cron.lastRun)}` : "Never run",
      warn: !health.cron.lastRun,
    },
  ];

  return (
    <div className="glass-card rounded-xl border-white/10 bg-white/5 p-6">
      <h3 className="mb-4 text-lg font-semibold text-white">System Health</h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              {item.ok ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : item.warn ? (
                <AlertTriangle className="h-5 w-5 text-amber-400" />
              ) : (
                <XCircle className="h-5 w-5 text-red-400" />
              )}
              <div>
                <p className="text-sm font-medium text-white">{item.label}</p>
                <p className="text-[11px] text-white/50">{item.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}