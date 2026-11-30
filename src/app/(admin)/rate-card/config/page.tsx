import { db } from "@/lib/db";
import { DEFAULT_SOLUTIONS, DEFAULT_SCALE, DEFAULT_PROCESS, DEFAULT_FAQS } from "@/lib/pricing";
import { ConfigManager } from "./config-manager";

export const dynamic = "force-dynamic";

export default async function ConfigPage() {
  const cfg = await db.servicesConfig.findUnique({ where: { id: "singleton" } });

  const config = {
    gstRate: cfg?.gstRate ?? 0.18,
    appFactor: cfg?.appFactor ?? 3.4,
    comboFactor: cfg?.comboFactor ?? 0.78,
    rushUplift: cfg?.rushUplift ?? 0.25,
    heroHeadline: cfg?.heroHeadline ?? "Build the exact",
    heroHighlight: cfg?.heroHighlight ?? "software your business",
    heroTail: cfg?.heroTail ?? "actually needs.",
    heroSub: cfg?.heroSub ?? "",
    process: (cfg?.process as any[]) ?? DEFAULT_PROCESS,
    faqs: (cfg?.faqs as any[]) ?? DEFAULT_FAQS,
  };

  return <ConfigManager config={config} />;
}