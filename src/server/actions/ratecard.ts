"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { requirePermission } from "@/lib/permissions";
import { auditFromSession } from "@/lib/audit";
import { toErrorMessage, type ActionResult } from "@/lib/errors";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { DEFAULT_SOLUTIONS, DEFAULT_SCALE } from "@/lib/pricing";

const json = (v: unknown): Prisma.InputJsonValue => v as Prisma.InputJsonValue;

function bust() {
  revalidatePath("/services");
  revalidatePath("/rate-card", "layout");
}

async function staff() {
  const session = await auth();
  if (!session?.user) throw new Error("UNAUTHENTICATED");
  requirePermission(session.user.role, "settings.edit");
  return session;
}

/* ── INDUSTRIES ── */
export const industrySchema = z.object({
  slug: z.string().min(1), name: z.string().min(1), shortName: z.string().min(1),
  description: z.string(), iconKey: z.string(), accent: z.string(),
  websiteBase: z.number().min(0), includedPages: z.number().min(1),
  modulesText: z.string(), sortOrder: z.number(), isActive: z.boolean(),
});
export type IndustryInput = z.infer<typeof industrySchema>;

export async function upsertIndustryAction(id: string | null, input: IndustryInput): Promise<ActionResult> {
  try {
    const session = await staff();
    const d = industrySchema.parse(input);
    const modules = d.modulesText.split("\n").map((m) => m.trim()).filter(Boolean);
    const data = { slug: d.slug, name: d.name, shortName: d.shortName, description: d.description, iconKey: d.iconKey, accent: d.accent, websiteBase: d.websiteBase, includedPages: d.includedPages, modules, sortOrder: d.sortOrder, isActive: d.isActive };

    if (id) await db.industry.update({ where: { id }, data });
    else await db.industry.create({ data });

    await auditFromSession(session)({ action: id ? "ratecard.industry.update" : "ratecard.industry.create", entityType: "Industry", entityId: id ?? d.slug, metadata: { name: d.name } });
    bust();
    return { success: true, message: "Industry saved" };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}

export async function deleteIndustryAction(id: string): Promise<ActionResult> {
  try {
    const session = await staff();
    await db.industry.delete({ where: { id } });
    await auditFromSession(session)({ action: "ratecard.industry.delete", entityType: "Industry", entityId: id });
    bust();
    return { success: true };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}

/* ── ADDONS ── */
export const addonSchema = z.object({
  key: z.string().min(1), name: z.string().min(1), description: z.string(),
  iconKey: z.string(), accent: z.string(),
  websitePrice: z.number().min(0), appPrice: z.number().min(0), comboPrice: z.number().min(0),
  defaultOn: z.boolean(), sortOrder: z.number(), isActive: z.boolean(),
});
export type AddonInput = z.infer<typeof addonSchema>;

export async function upsertAddonAction(id: string | null, input: AddonInput): Promise<ActionResult> {
  try {
    const session = await staff();
    const d = addonSchema.parse(input);
    if (id) await db.rateAddon.update({ where: { id }, data: d });
    else await db.rateAddon.create({ data: d });
    await auditFromSession(session)({ action: id ? "ratecard.addon.update" : "ratecard.addon.create", entityType: "RateAddon", entityId: id ?? d.key, metadata: { name: d.name } });
    bust();
    return { success: true, message: "Add-on saved" };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}

export async function deleteAddonAction(id: string): Promise<ActionResult> {
  try {
    const session = await staff();
    await db.rateAddon.delete({ where: { id } });
    await auditFromSession(session)({ action: "ratecard.addon.delete", entityType: "RateAddon", entityId: id });
    bust();
    return { success: true };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}

/* ── TIERS ── */
export const tierSchema = z.object({
  key: z.string().min(1), name: z.string().min(1), description: z.string(),
  multiplier: z.number().min(0.5).max(5), accent: z.string(), sortOrder: z.number(), isActive: z.boolean(),
});
export async function upsertTierAction(id: string | null, input: z.infer<typeof tierSchema>): Promise<ActionResult> {
  try {
    const session = await staff();
    const d = tierSchema.parse(input);
    if (id) await db.designTier.update({ where: { id }, data: d });
    else await db.designTier.create({ data: d });
    await auditFromSession(session)({ action: "ratecard.tier.save", entityType: "DesignTier", entityId: id ?? d.key });
    bust();
    return { success: true };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}
export async function deleteTierAction(id: string): Promise<ActionResult> {
  try { const s = await staff(); await db.designTier.delete({ where: { id } }); await auditFromSession(s)({ action: "ratecard.tier.delete", entityType: "DesignTier", entityId: id }); bust(); return { success: true }; }
  catch (e) { return { success: false, error: toErrorMessage(e) }; }
}

/* ── PLANS ── */
export const planSchema = z.object({
  key: z.string().min(1), name: z.string().min(1), description: z.string(),
  monthly: z.number().min(0), sortOrder: z.number(), isActive: z.boolean(),
});
export async function upsertPlanAction(id: string | null, input: z.infer<typeof planSchema>): Promise<ActionResult> {
  try {
    const session = await staff();
    const d = planSchema.parse(input);
    if (id) await db.maintenancePlan.update({ where: { id }, data: d });
    else await db.maintenancePlan.create({ data: d });
    await auditFromSession(session)({ action: "ratecard.plan.save", entityType: "MaintenancePlan", entityId: id ?? d.key });
    bust();
    return { success: true };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}
export async function deletePlanAction(id: string): Promise<ActionResult> {
  try { const s = await staff(); await db.maintenancePlan.delete({ where: { id } }); await auditFromSession(s)({ action: "ratecard.plan.delete", entityType: "MaintenancePlan", entityId: id }); bust(); return { success: true }; }
  catch (e) { return { success: false, error: toErrorMessage(e) }; }
}

/* ── GLOBAL CONFIG ── */
export const configSchema = z.object({
  gstRate: z.number().min(0).max(1), appFactor: z.number().min(1).max(10),
  comboFactor: z.number().min(0.1).max(1), rushUplift: z.number().min(0).max(1),
  heroHeadline: z.string(), heroHighlight: z.string(), heroTail: z.string(), heroSub: z.string(),
  processJson: z.string(), faqsJson: z.string(),
});
export async function saveConfigAction(input: z.infer<typeof configSchema>): Promise<ActionResult> {
  try {
    const session = await staff();
    const d = configSchema.parse(input);
    let process, faqs;
    try { process = JSON.parse(d.processJson); faqs = JSON.parse(d.faqsJson); }
    catch { return { success: false, error: "Process or FAQ JSON is not valid." }; }

        await db.servicesConfig.upsert({
      where: { id: "singleton" },
      update: {
        gstRate: d.gstRate,
        appFactor: d.appFactor,
        comboFactor: d.comboFactor,
        rushUplift: d.rushUplift,
        heroHeadline: d.heroHeadline,
        heroHighlight: d.heroHighlight,
        heroTail: d.heroTail,
        heroSub: d.heroSub,
        process,
        faqs,
      },
      create: {
        id: "singleton",
        gstRate: d.gstRate,
        appFactor: d.appFactor,
        comboFactor: d.comboFactor,
        rushUplift: d.rushUplift,
        heroHeadline: d.heroHeadline,
        heroHighlight: d.heroHighlight,
        heroTail: d.heroTail,
        heroSub: d.heroSub,
        solutions: json(DEFAULT_SOLUTIONS),
        scaleStops: json(DEFAULT_SCALE),
        process,
        faqs,
      },
    });
    await auditFromSession(session)({ action: "ratecard.config.save", entityType: "ServicesConfig", entityId: "singleton" });
    bust();
    return { success: true, message: "Configuration saved" };
  } catch (e) { return { success: false, error: toErrorMessage(e) }; }
}