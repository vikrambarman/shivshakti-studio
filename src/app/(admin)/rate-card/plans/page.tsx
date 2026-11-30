import { db } from "@/lib/db";
import { PlansManager } from "./plans-manager";

export const dynamic = "force-dynamic";

export default async function PlansPage() {
  const plans = await db.maintenancePlan.findMany({ orderBy: { sortOrder: "asc" } });
  return <PlansManager plans={plans} />;
}