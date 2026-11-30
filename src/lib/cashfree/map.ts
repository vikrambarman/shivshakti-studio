import type { PaymentMethod } from "@prisma/client";
import type { CashfreePayment } from "./types";

export function mapPaymentMethod(payment?: CashfreePayment | null): PaymentMethod {
  const raw = payment?.payment_method;
  const key = typeof raw === "string" ? raw.toLowerCase() : Object.keys(raw || {})[0]?.toLowerCase();

  switch (key) {
    case "upi":
      return "UPI";
    case "card":
    case "credit_card":
    case "debit_card":
      return "CARD";
    case "netbanking":
    case "nb":
      return "NETBANKING";
    case "wallet":
      return "WALLET";
    case "emi":
      return "EMI";
    case "paylater":
      return "PAYLATER";
    default:
      return "UNKNOWN";
  }
}

export function mapPaymentStatus(
  status?: string
): "SUCCESS" | "FAILED" | "PENDING" | "USER_DROPPED" {
  switch (status) {
    case "SUCCESS":
      return "SUCCESS";
    case "USER_DROPPED":
      return "USER_DROPPED";
    case "FAILED":
    case "VOID":
      return "FAILED";
    default:
      return "PENDING";
  }
}