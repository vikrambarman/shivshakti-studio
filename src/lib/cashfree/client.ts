import "server-only";
import crypto from "node:crypto";
import { getCashfreeConfig } from "./config";
import { AppError } from "@/lib/errors";
import type { CashfreeCreateOrderInput, CashfreeOrder, CashfreePayment } from "./types";

export { getCashfreeConfig } from "./config";

const MAX_RETRIES = 2;
const TIMEOUT_MS = 15_000;

async function cfFetch<T>(
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown; idempotencyKey?: string } = {}
): Promise<T> {
  const cfg = getCashfreeConfig();
  const url = `${cfg.baseUrl}${path}`;
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        method: init.method || "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-api-version": cfg.apiVersion,
          "x-client-id": cfg.appId,
          "x-client-secret": cfg.secretKey,
          ...(init.idempotencyKey ? { "x-idempotency-key": init.idempotencyKey } : {}),
        },
        body: init.body ? JSON.stringify(init.body) : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      const text = await res.text();
      const json = text ? (JSON.parse(text) as unknown) : null;

      if (res.ok) return json as T;

      // 4xx = business error, retry nahi karna
      const message =
        (json as { message?: string; error_description?: string } | null)?.message ||
        `Cashfree request failed (${res.status})`;

      if (res.status < 500 && res.status !== 429) {
        throw new AppError("CASHFREE_API_ERROR", message, res.status);
      }
      lastError = new AppError("CASHFREE_API_ERROR", message, res.status);
    } catch (error) {
      if (error instanceof AppError && error.status < 500 && error.status !== 429) throw error;
      lastError = error;
    }

    if (attempt < MAX_RETRIES) {
      await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new AppError("CASHFREE_UNREACHABLE", "Unable to reach Cashfree", 502);
}

/** Cashfree order_id: only a-zA-Z0-9_- , max 50 chars */
export function sanitizeOrderId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 50);
}

export async function createCashfreeOrder(input: CashfreeCreateOrderInput): Promise<CashfreeOrder> {
  if (!Number.isFinite(input.orderAmount) || input.orderAmount < 1) {
    throw new AppError("INVALID_AMOUNT", "Order amount must be at least ₹1", 400);
  }

  return cfFetch<CashfreeOrder>("/orders", {
    method: "POST",
    idempotencyKey: input.orderId,
    body: {
      order_id: input.orderId,
      order_amount: Number(input.orderAmount.toFixed(2)),
      order_currency: input.orderCurrency || "INR",
      customer_details: {
        customer_id: input.customerId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 50) || "customer",
        customer_name: input.customerName.slice(0, 100),
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone.replace(/\D/g, "").slice(-10),
      },
      order_meta: {
        return_url: input.returnUrl,
        ...(input.notifyUrl ? { notify_url: input.notifyUrl } : {}),
      },
      ...(input.orderNote ? { order_note: input.orderNote.slice(0, 200) } : {}),
      ...(input.orderExpiryTime ? { order_expiry_time: input.orderExpiryTime } : {}),
    },
  });
}

export async function getCashfreeOrder(orderId: string): Promise<CashfreeOrder> {
  return cfFetch<CashfreeOrder>(`/orders/${encodeURIComponent(orderId)}`);
}

export async function getCashfreePayments(orderId: string): Promise<CashfreePayment[]> {
  return cfFetch<CashfreePayment[]>(`/orders/${encodeURIComponent(orderId)}/payments`);
}

/**
 * Cashfree webhook signature = base64( HMAC-SHA256( secret, timestamp + rawBody ) )
 * Headers: x-webhook-signature, x-webhook-timestamp
 */
export function verifyCashfreeWebhookSignature(params: {
  rawBody: string;
  signature: string | null;
  timestamp: string | null;
  toleranceSeconds?: number;
}): boolean {
  const { rawBody, signature, timestamp, toleranceSeconds = 300 } = params;
  if (!signature || !timestamp) return false;

  const ts = Number(timestamp);
  if (!Number.isFinite(ts)) return false;

  const nowSeconds = Math.floor(Date.now() / 1000);
  const tsSeconds = ts > 1e12 ? Math.floor(ts / 1000) : ts; // ms or s
  if (Math.abs(nowSeconds - tsSeconds) > toleranceSeconds) return false;

  const { webhookSecret } = getCashfreeConfig();
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}${rawBody}`)
    .digest("base64");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}