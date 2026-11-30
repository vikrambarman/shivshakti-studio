import "server-only";
import { AppError } from "@/lib/errors";

export type CashfreeEnv = "sandbox" | "production";

export function getCashfreeConfig() {
  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const env = (process.env.CASHFREE_ENV || "sandbox") as CashfreeEnv;

  if (!appId || !secretKey) {
    throw new AppError(
      "CASHFREE_NOT_CONFIGURED",
      "Cashfree credentials missing. Set CASHFREE_APP_ID and CASHFREE_SECRET_KEY.",
      500
    );
  }

  return {
    appId,
    secretKey,
    webhookSecret: process.env.CASHFREE_WEBHOOK_SECRET || secretKey,
    env,
    apiVersion: process.env.CASHFREE_API_VERSION || "2025-01-01",
    baseUrl: env === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg",
  };
}