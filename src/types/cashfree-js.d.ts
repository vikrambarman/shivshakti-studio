declare module "@cashfreepayments/cashfree-js" {
  export interface CashfreeCheckoutResult {
    error?: { message?: string; code?: string };
    redirect?: boolean;
    paymentDetails?: { paymentMessage?: string };
  }
  export interface CashfreeInstance {
    checkout(options: {
      paymentSessionId: string;
      redirectTarget?: "_self" | "_blank" | "_modal" | HTMLElement;
    }): Promise<CashfreeCheckoutResult>;
  }
  export function load(options: { mode: "sandbox" | "production" }): Promise<CashfreeInstance | null>;
}