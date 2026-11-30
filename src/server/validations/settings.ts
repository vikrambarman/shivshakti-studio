import { z } from "zod";

export const generalSettingsSchema = z.object({
  businessName: z.string().min(1).max(100),
  businessLegalName: z.string().min(1).max(200),
  businessEmail: z.string().email(),
  businessPhone: z.string().min(10).max(20),
  businessAddress: z.string().max(500),
  businessGstin: z.string().max(20).optional(),
  businessState: z.string().max(50),
  businessStateCode: z.string().max(5),
  businessWebsite: z.string().url().or(z.literal("")).optional(),
});
export type GeneralSettingsInput = z.infer<typeof generalSettingsSchema>;

export const billingSettingsSchema = z.object({
  defaultTaxRate: z.number().min(0).max(100),
  defaultDueDays: z.number().min(0).max(365),
  invoicePrefix: z.string().min(1).max(10).regex(/^[A-Z0-9]+$/i, "Only letters/numbers"),
  receiptPrefix: z.string().min(1).max(10).regex(/^[A-Z0-9]+$/i, "Only letters/numbers"),
});
export type BillingSettingsInput = z.infer<typeof billingSettingsSchema>;

export const emailSettingsSchema = z.object({
  emailFromAddress: z.string().email(),
  emailFromName: z.string().min(1).max(100),
  invoiceEmailSubject: z.string().min(5).max(200),
  receiptEmailSubject: z.string().min(5).max(200),
});
export type EmailSettingsInput = z.infer<typeof emailSettingsSchema>;

export const notificationSettingsSchema = z.object({
  renewalReminderDays: z.string().regex(/^\d+(,\d+)*$/, "Comma-separated numbers"),
  enableEmailNotifications: z.boolean(),
});
export type NotificationSettingsInput = z.infer<typeof notificationSettingsSchema>;