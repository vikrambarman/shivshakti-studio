import { db } from "@/lib/db";
import { ICON_OPTIONS } from "@/lib/ratecard";
import { IndustryManager } from "./industry-manager";

export const dynamic = "force-dynamic";

export default async function IndustriesPage() {
  const industries = await db.industry.findMany({ orderBy: { sortOrder: "asc" } });
  const rows = industries.map((i) => ({ ...i, modules: (i.modules as string[]) ?? [] }));
  return <IndustryManager industries={rows} iconOptions={ICON_OPTIONS} />;
}