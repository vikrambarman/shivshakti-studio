import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";

/**
 * Settings resolution order:
 * 1. process.env (production override)
 * 2. Database SystemSetting
 * 3. Hardcoded default
 *
 * `cache()` se same request me multiple calls par ek hi DB query.
 */

export interface SettingsSchema {
  // General
  businessName: string;
  businessLegalName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  businessGstin: string;
  businessState: string;
  businessStateCode: string;
  businessWebsite: string;
  // Billing
  defaultTaxRate: number;
  defaultDueDays: number;
  invoicePrefix: string;
  receiptPrefix: string;
  // Email
  emailFromAddress: string;
  emailFromName: string;
  invoiceEmailSubject: string;
  receiptEmailSubject: string;
  // Notifications
  renewalReminderDays: string; // "30,15,5,0"
  enableEmailNotifications: boolean;
}

const DEFAULTS: SettingsSchema = {
  businessName: "Shivshakti Studio",
  businessLegalName: "Shivshakti Computer Academy",
  businessEmail: "studio@shivshakticomputer.in",
  businessPhone: "+91 9876543210",
  businessAddress: "Ambikapur, Surguja, Chhattisgarh - 497001",
  businessGstin: "",
  businessState: "Chhattisgarh",
  businessStateCode: "22",
  businessWebsite: "https://shivshakticomputer.in",

  defaultTaxRate: 18,
  defaultDueDays: 7,
  invoicePrefix: "SS",
  receiptPrefix: "RC",

  emailFromAddress: "no-reply@shivshakticomputer.in",
  emailFromName: "Shivshakti Studio",
  invoiceEmailSubject: "Invoice {invoiceNumber} — {amount}",
  receiptEmailSubject: "Payment received {amount} — Receipt {receiptNumber}",

  renewalReminderDays: "30,15,5,0",
  enableEmailNotifications: true,
};

/** Map: setting key -> env var name */
const ENV_MAP: Partial<Record<keyof SettingsSchema, string>> = {
  businessName: "BUSINESS_NAME",
  businessLegalName: "BUSINESS_LEGAL_NAME",
  businessEmail: "BUSINESS_EMAIL",
  businessPhone: "BUSINESS_PHONE",
  businessAddress: "BUSINESS_ADDRESS",
  businessGstin: "BUSINESS_GSTIN",
  businessState: "BUSINESS_STATE",
  businessStateCode: "BUSINESS_STATE_CODE",
  businessWebsite: "BUSINESS_WEBSITE",
  emailFromAddress: "EMAIL_FROM_ADDRESS",
  emailFromName: "EMAIL_FROM_NAME",
};

const NUMERIC_KEYS: Set<keyof SettingsSchema> = new Set([
  "defaultTaxRate",
  "defaultDueDays",
]);

const BOOLEAN_KEYS: Set<keyof SettingsSchema> = new Set([
  "enableEmailNotifications",
]);

export const getSettings = cache(async (): Promise<SettingsSchema> => {
  const rows = await db.systemSetting.findMany({ select: { key: true, value: true } });
  const dbMap = new Map(rows.map((r) => [r.key, r.value]));

  const result: Record<string, unknown> = {};

  for (const key of Object.keys(DEFAULTS) as Array<keyof SettingsSchema>) {
    // 1) Env override
    const envKey = ENV_MAP[key];
    if (envKey && process.env[envKey]) {
      result[key] = coerce(process.env[envKey]!, key);
      continue;
    }
    // 2) DB
    const dbVal = dbMap.get(key);
    if (dbVal !== undefined) {
      result[key] = coerce(dbVal, key);
      continue;
    }
    // 3) Default
    result[key] = DEFAULTS[key];
  }

  return result as unknown as SettingsSchema;
});

function coerce(raw: string, key: keyof SettingsSchema): unknown {
  if (NUMERIC_KEYS.has(key)) return Number(raw);
  if (BOOLEAN_KEYS.has(key)) return raw === "true" || raw === "1";
  return raw;
}

/** Save a setting (admin only — server action se call karo) */
export async function saveSetting(
  key: keyof SettingsSchema,
  value: string,
  category: string,
  updatedBy: string
): Promise<void> {
  await db.systemSetting.upsert({
    where: { key },
    create: { key, value, category, updatedBy, description: null },
    update: { value, updatedBy, updatedAt: new Date() },
  });
}

/** Bulk save (transaction) */
export async function saveSettings(
  entries: Array<{ key: keyof SettingsSchema; value: string; category: string }>,
  updatedBy: string
): Promise<void> {
  await db.$transaction(
    entries.map((e) =>
      db.systemSetting.upsert({
        where: { key: e.key },
        create: { key: e.key, value: e.value, category: e.category, updatedBy },
        update: { value: e.value, updatedBy, updatedAt: new Date() },
      })
    )
  );
}