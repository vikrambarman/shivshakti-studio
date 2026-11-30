// import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
  DEFAULT_SOLUTIONS, DEFAULT_SCALE, DEFAULT_PROCESS, DEFAULT_FAQS,
  type RateCard, type SolutionMeta, type ScaleStop,
} from "./pricing";

const json = (v: unknown): Prisma.InputJsonValue => v as Prisma.InputJsonValue;

export * from "./pricing";

const asJson = (v: unknown): Prisma.InputJsonValue => v as Prisma.InputJsonValue;

export const getRateCard = cache(async (): Promise<RateCard> => {
  const [inds, adds, tiers, plans, cfg] = await Promise.all([
    db.industry.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.rateAddon.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.designTier.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.maintenancePlan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.servicesConfig.findUnique({ where: { id: "singleton" } }),
  ]);

  const c =
    cfg ??
    (await db.servicesConfig.create({
      data: {
        id: "singleton",
        solutions: asJson(DEFAULT_SOLUTIONS),
        scaleStops: asJson(DEFAULT_SCALE),
        process: asJson(DEFAULT_PROCESS),
        faqs: asJson(DEFAULT_FAQS),
      },
    }));

  return {
    industries: inds.map((i) => ({ ...i, modules: (i.modules as string[]) ?? [] })),
    addons: adds.map((a) => ({
      ...a,
      price: { website: a.websitePrice, app: a.appPrice, combo: a.comboPrice },
    })),
    tiers,
    plans,
    solutions: (c.solutions as unknown as SolutionMeta[]) ?? DEFAULT_SOLUTIONS,
    scaleStops: (c.scaleStops as unknown as ScaleStop[]) ?? DEFAULT_SCALE,
    gstRate: c.gstRate,
    appFactor: c.appFactor,
    comboFactor: c.comboFactor,
    rushUplift: c.rushUplift,
    hero: { headline: c.heroHeadline, highlight: c.heroHighlight, tail: c.heroTail, sub: c.heroSub },
    process: (c.process as unknown as { title: string; copy: string }[]) ?? DEFAULT_PROCESS,
    faqs: (c.faqs as unknown as { q: string; a: string }[]) ?? DEFAULT_FAQS,
  };
});