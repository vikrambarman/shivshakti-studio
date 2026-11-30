import { db } from "@/lib/db";
import { getCashfreeConfig } from "@/lib/cashfree/client";
import { getEmailClient } from "@/lib/email/client";
import { SystemHealth } from "@/components/settings/system-health";

export const dynamic = "force-dynamic";

export default async function SystemSettingsPage() {
  // Database check
  const dbStart = Date.now();
  let dbOk = false;
  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {}
  const dbLatency = Date.now() - dbStart;

  // Email check
  const emailClient = getEmailClient();
  const emailOk = !!emailClient;
  const emailProvider = process.env.RESEND_API_KEY ? "Resend" : "None";

  // Cashfree check
  let cashfreeOk = false;
  let cashfreeEnv = "unknown";
  try {
    const cfg = getCashfreeConfig();
    cashfreeOk = true;
    cashfreeEnv = cfg.env;
  } catch {}

  // Cron last run
  const lastCron = await db.auditLog.findFirst({
    where: { action: "cron.renewal_reminders" },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });

  return (
    <SystemHealth
      health={{
        database: { ok: dbOk, latencyMs: dbLatency },
        email: { ok: emailOk, configured: emailOk, provider: emailProvider },
        cashfree: { ok: cashfreeOk, env: cashfreeEnv },
        cron: { ok: !!lastCron, lastRun: lastCron?.createdAt ?? null },
      }}
    />
  );
}