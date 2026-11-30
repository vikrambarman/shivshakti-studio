import { db } from "@/lib/db";
import { DEFAULT_SOLUTIONS, DEFAULT_SCALE } from "@/lib/ratecard";
import { RulesManager } from "./rules-manager";

export const dynamic = "force-dynamic";

export default async function RulesPage() {
  const [tiers, plans, cfg] = await Promise.all([
    db.designTier.findMany({ orderBy: { sortOrder: "asc" } }),
    db.maintenancePlan.findMany({ orderBy: { sortOrder: "asc" } }),
    db.servicesConfig.findUnique({ where: { id: "singleton" } }),
  ]);
  const c = cfg ?? { gstRate: 0.18, appFactor: 3.4, comboFactor: 0.78, rushUplift: 0.25, heroHeadline: "", heroHighlight: "", heroTail: "", heroSub: "", process: DEFAULT_SOLUTIONS ? [] : [], faqs: [] } as any;
  return <RulesManager tiers={tiers} plans={plans} config={{
    gstRate: c.gstRate, appFactor: c.appFactor, comboFactor: c.comboFactor, rushUplift: c.rushUplift,
    heroHeadline: c.heroHeadline, heroHighlight: c.heroHighlight, heroTail: c.heroTail, heroSub: c.heroSub,
    process: (c.process as any[]) ?? [], faqs: (c.faqs as any[]) ?? [],
  }} />;
}