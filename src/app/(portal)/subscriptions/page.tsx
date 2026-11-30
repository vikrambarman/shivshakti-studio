import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { RenewSubscriptions } from "@/components/billing/renew-subscriptions";
import { subscriptionHealth, daysUntil } from "@/lib/services/billing-cycle";

export default async function ClientSubscriptionsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "CLIENT" || !session.user.clientId) redirect("/dashboard");

  const subs = await db.clientSubscription.findMany({
    where: { clientId: session.user.clientId },
    include: { masterService: true },
    orderBy: { expiryDate: "asc" },
  });

  const rows = subs.map((s) => ({
    id: s.id,
    name: s.masterService.name,
    category: s.masterService.category,
    cycle: s.masterService.billingCycle,
    price: s.customPrice ?? s.masterService.basePrice,
    expiryDate: s.expiryDate.toISOString(),
    isActive: s.isActive,
    health: subscriptionHealth(s.expiryDate),
    daysLeft: daysUntil(s.expiryDate),
    meta: (s.metaData ?? null) as Record<string, string> | null,
  }));

  return (
    <DashboardShell>
      <div className="page-transition space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">My Services</h1>
          <p className="text-white/60">
            Domain, hosting, AMC — sab yahi se renew karein. Alag-alag jagah login karne ki zaroorat nahi.
          </p>
        </div>
        <RenewSubscriptions subscriptions={rows} />
      </div>
    </DashboardShell>
  );
}