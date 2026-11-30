export interface CashfreeCreateOrderInput {
  orderId: string;
  orderAmount: number;
  orderCurrency?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl: string;
  notifyUrl?: string;
  orderNote?: string;
  orderExpiryTime?: string; // ISO
}

export interface CashfreeOrder {
  cf_order_id: number | string;
  order_id: string;
  entity?: string;
  order_currency: string;
  order_amount: number;
  order_status: "ACTIVE" | "PAID" | "EXPIRED" | "TERMINATED" | string;
  payment_session_id: string;
  order_expiry_time?: string;
  customer_details?: Record<string, unknown>;
}

export interface CashfreePayment {
  cf_payment_id: number | string;
  order_id?: string;
  entity?: string;
  payment_status: "SUCCESS" | "NOT_ATTEMPTED" | "FAILED" | "USER_DROPPED" | "VOID" | "PENDING" | string;
  payment_amount: number;
  payment_currency?: string;
  payment_message?: string;
  payment_time?: string;
  bank_reference?: string;
  auth_id?: string;
  payment_method?: Record<string, unknown> | string;
  error_details?: { error_code?: string; error_description?: string } | null;
}

export interface CashfreeWebhookPayload {
  type?: string;
  event_time?: string;
  data?: {
    order?: { order_id?: string; order_amount?: number; order_currency?: string };
    payment?: CashfreePayment;
    customer_details?: { customer_id?: string; customer_email?: string; customer_phone?: string };
    error_details?: { error_code?: string; error_description?: string } | null;
  };
}