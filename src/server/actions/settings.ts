"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { AppError, toErrorMessage, type ActionResult } from "@/lib/errors";
import { auditFromSession } from "@/lib/audit";
import { requirePermission } from "@/lib/permissions";
import { saveSettings, getSettings, type SettingsSchema } from "@/lib/settings";
import {
  generalSettingsSchema,
  billingSettingsSchema,
  emailSettingsSchema,
  notificationSettingsSchema,
  type GeneralSettingsInput,
  type BillingSettingsInput,
  type EmailSettingsInput,
  type NotificationSettingsInput,
} from "@/server/validations/settings";

async function getAdminSession() {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHENTICATED", "Please login", 401);
  requirePermission(session.user.role, "settings.edit");
  return session;
}

export async function loadSettingsAction(): Promise<ActionResult<SettingsSchema>> {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError("UNAUTHENTICATED", "Please login", 401);
    requirePermission(session.user.role, "settings.view");
    const settings = await getSettings();
    return { success: true, data: settings };
  } catch (error) {
    return { success: false, error: toErrorMessage(error) };
  }
}

export async function saveGeneralSettingsAction(
  input: GeneralSettingsInput
): Promise<ActionResult> {
  try {
    const session = await getAdminSession();
    const data = generalSettingsSchema.parse(input);

    await saveSettings(
      [
        { key: "businessName", value: data.businessName, category: "general" },
        { key: "businessLegalName", value: data.businessLegalName, category: "general" },
        { key: "businessEmail", value: data.businessEmail, category: "general" },
        { key: "businessPhone", value: data.businessPhone, category: "general" },
        { key: "businessAddress", value: data.businessAddress, category: "general" },
        { key: "businessGstin", value: data.businessGstin ?? "", category: "general" },
        { key: "businessState", value: data.businessState, category: "general" },
        { key: "businessStateCode", value: data.businessStateCode, category: "general" },
        { key: "businessWebsite", value: data.businessWebsite ?? "", category: "general" },
      ],
      session.user.id
    );

    await auditFromSession(session)({
      action: "settings.update",
      entityType: "Setting",
      entityId: "general",
      metadata: { keys: Object.keys(data) },
    });

    revalidatePath("/settings");
    return { success: true, message: "General settings saved" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to save") };
  }
}

export async function saveBillingSettingsAction(
  input: BillingSettingsInput
): Promise<ActionResult> {
  try {
    const session = await getAdminSession();
    const data = billingSettingsSchema.parse(input);

    await saveSettings(
      [
        { key: "defaultTaxRate", value: String(data.defaultTaxRate), category: "billing" },
        { key: "defaultDueDays", value: String(data.defaultDueDays), category: "billing" },
        { key: "invoicePrefix", value: data.invoicePrefix.toUpperCase(), category: "billing" },
        { key: "receiptPrefix", value: data.receiptPrefix.toUpperCase(), category: "billing" },
      ],
      session.user.id
    );

    await auditFromSession(session)({
      action: "settings.update",
      entityType: "Setting",
      entityId: "billing",
      metadata: data,
    });

    revalidatePath("/settings");
    return { success: true, message: "Billing settings saved" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to save") };
  }
}

export async function saveEmailSettingsAction(
  input: EmailSettingsInput
): Promise<ActionResult> {
  try {
    const session = await getAdminSession();
    const data = emailSettingsSchema.parse(input);

    await saveSettings(
      [
        { key: "emailFromAddress", value: data.emailFromAddress, category: "email" },
        { key: "emailFromName", value: data.emailFromName, category: "email" },
        { key: "invoiceEmailSubject", value: data.invoiceEmailSubject, category: "email" },
        { key: "receiptEmailSubject", value: data.receiptEmailSubject, category: "email" },
      ],
      session.user.id
    );

    await auditFromSession(session)({
      action: "settings.update",
      entityType: "Setting",
      entityId: "email",
      metadata: { keys: Object.keys(data) },
    });

    revalidatePath("/settings");
    return { success: true, message: "Email settings saved" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to save") };
  }
}

export async function saveNotificationSettingsAction(
  input: NotificationSettingsInput
): Promise<ActionResult> {
  try {
    const session = await getAdminSession();
    const data = notificationSettingsSchema.parse(input);

    await saveSettings(
      [
        { key: "renewalReminderDays", value: data.renewalReminderDays, category: "notifications" },
        {
          key: "enableEmailNotifications",
          value: data.enableEmailNotifications ? "true" : "false",
          category: "notifications",
        },
      ],
      session.user.id
    );

    await auditFromSession(session)({
      action: "settings.update",
      entityType: "Setting",
      entityId: "notifications",
      metadata: data,
    });

    revalidatePath("/settings");
    return { success: true, message: "Notification settings saved" };
  } catch (error) {
    return { success: false, error: toErrorMessage(error, "Failed to save") };
  }
}