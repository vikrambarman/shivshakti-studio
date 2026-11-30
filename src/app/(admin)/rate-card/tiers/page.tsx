import { db } from "@/lib/db";
import { TiersManager } from "./tiers-manager";

export const dynamic = "force-dynamic";

export default async function TiersPage() {
  const tiers = await db.designTier.findMany({ orderBy: { sortOrder: "asc" } });
  return <TiersManager tiers={tiers} />;
}