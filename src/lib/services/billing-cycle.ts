import { addMonths, addYears } from "date-fns";
import type { BillingCycle } from "@prisma/client";

export function addCycle(from: Date, cycle: BillingCycle): Date {
  switch (cycle) {
    case "MONTHLY":
      return addMonths(from, 1);
    case "ANNUALLY":
      return addYears(from, 1);
    default:
      return from; // ONE_TIME -> no extension
  }
}

/** Renewal hamesha current expiry se aage badhe; expire ho chuka ho to aaj se */
export function renewalBaseDate(currentExpiry: Date, now = new Date()): Date {
  return currentExpiry > now ? currentExpiry : now;
}

export function daysUntil(date: Date, now = new Date()): number {
  const ms = date.getTime() - now.getTime();
  return Math.ceil(ms / 86_400_000);
}

export type SubscriptionHealth = "ACTIVE" | "DUE_SOON" | "EXPIRED";

export function subscriptionHealth(expiry: Date, now = new Date()): SubscriptionHealth {
  const days = daysUntil(expiry, now);
  if (days < 0) return "EXPIRED";
  if (days <= 15) return "DUE_SOON";
  return "ACTIVE";
}