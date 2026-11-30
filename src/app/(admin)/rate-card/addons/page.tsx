import { db } from "@/lib/db";
import { ICON_OPTIONS } from "@/lib/ratecard";
import { AddonManager } from "./addon-manager";

export const dynamic = "force-dynamic";

export default async function AddonsPage() {
  const addons = await db.rateAddon.findMany({ orderBy: { sortOrder: "asc" } });
  return <AddonManager addons={addons} iconOptions={ICON_OPTIONS} />;
}