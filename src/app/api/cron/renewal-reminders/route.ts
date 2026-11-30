import { NextResponse } from "next/server";
import { addDays, endOfDay, startOfDay, format } from "date-fns";
import { db } from "@/lib/db";
import { getAppUrl } from "@/lib/app-url";
import { REMINDER_STAGES } from "@/lib/constants/business";
import { sendEmail } from "@/lib/email/client";
import { renewalReminderEmailTemplate } from "@/lib/email/templates";
import { daysUntil } from "@/lib/services/billing-cycle";
import { audit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const querySecret = new URL(req.url).searchParams.get("secret");

  if (!secret || (authHeader !== `Bearer ${secret}` && querySecret !== secret)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const appUrl = getAppUrl();
  let emailsSent = 0;
  let expiredMarked = 0;

  for (const stage of REMINDER_STAGES) {
    const target = addDays(now, stage);

    const subs = await db.clientSubscription.findMany({
      where: {
        isActive: true,
        autoRenew: true,
        masterService: { billingCycle: { not: "ONE_TIME" } },
        expiryDate: { gte: startOfDay(target), lte: endOfDay(target) },
      },
      include: { client: true, masterService: true },
    });

    // client-wise group -> ek hi email me saari services
    const byClient = new Map<string, typeof subs>();
    for (const sub of subs) {
      const periodKey = format(sub.expiryDate, "yyyy-MM-dd");
      const already = await db.renewalReminder.findUnique({
        where: {
          subscriptionId_stage_periodKey: { subscriptionId: sub.id, stage, periodKey },
        },
      });
      if (already) continue;
      byClient.set(sub.clientId, [...(byClient.get(sub.clientId) ?? []), sub]);
    }

    for (const [clientId, clientSubs] of byClient) {
      const client = clientSubs[0].client;
      const tpl = renewalReminderEmailTemplate({
        clientName: client.contactPerson || client.companyName,
        daysLeft: stage,
        services: clientSubs.map((s) => ({
          name: s.masterService.name,
          expiry: s.expiryDate,
          price: s.customPrice ?? s.masterService.basePrice,
        })),
        renewUrl: `${appUrl}/subscriptions`,
      });

      await sendEmail({ to: client.email, ...tpl });
      emailsSent++;

      await db.renewalReminder.createMany({
        data: clientSubs.map((s) => ({
          subscriptionId: s.id,
          stage,
          periodKey: format(s.expiryDate, "yyyy-MM-dd"),
        })),
        skipDuplicates: true,
      });
    }
  }

  // 7 din grace ke baad inactive mark
  const grace = addDays(now, -7);
  const expired = await db.clientSubscription.updateMany({
    where: { isActive: true, expiryDate: { lt: grace } },
    data: { isActive: false },
  });
  expiredMarked = expired.count;

  await audit({
    action: "cron.renewal_reminders",
    entityType: "System",
    metadata: { emailsSent, expiredMarked, stages: REMINDER_STAGES },
  });

  return NextResponse.json({ ok: true, emailsSent, expiredMarked, ranAt: now.toISOString() });
}
