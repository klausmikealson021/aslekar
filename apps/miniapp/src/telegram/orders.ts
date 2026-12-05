
import { API_BASE_URL } from "./auth";

export type OrderCurrency = "TMN" | "GRAM";

export type OrderProductType =
  | "premium"
  | "telegram_stars"
  | "ordinary_gift";

export interface CreateOrderItem {
  productType: OrderProductType;
  productRefId?: string;
  quantity: number;
  recipientUsername?: string;
}

export interface CreateOrderRequest {
  idempotencyKey: string;
  currencyCode: OrderCurrency;
  customerNote?: string;
  items: CreateOrderItem[];
}

export interface CreateOrderResponse {
  success: boolean;
  reused?: boolean;
  message?: string;
  order?: {
    id: string;
    orderNumber: string;
    status: string;
    currencyCode: OrderCurrency;
    subtotal: number;
    totalAmount: number;
    expiresAt: string;
  };
  items?: {
    id: string;
    productType: OrderProductType;
    productRefId: string;
    variantKey: string | null;
    productTitle: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
}

export interface CreateReceiptLinkResponse {
  success: boolean;
  message?: string;
  payment?: {
    id: string;
    amount: number;
    currencyCode: OrderCurrency;
    status: string;
  };
  receipt?: {
    expiresAt: string;
    botUrl: string;
  };
}

export async function createOrder(
  sessionId: string,
  order: CreateOrderRequest,
): Promise<CreateOrderResponse> {
  if (!sessionId) {
    throw new Error("نشست کاربر معتبر نیست. دوباره وارد Mini App شوید.");
  }

  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionId}`,
    },
    body: JSON.stringify(order),
  });

  const result = (await response.json()) as CreateOrderResponse;

  if (!response.ok || !result.success || !result.order) {
    throw new Error(
      result.message || `ثبت سفارش ناموفق بود (${response.status})`,
    );
  }

  return result;
}

export async function createReceiptLink(
  sessionId: string,
  orderId: string,
): Promise<CreateReceiptLinkResponse> {
  if (!sessionId) {
    throw new Error("نشست کاربر معتبر نیست.");
  }

  if (!orderId) {
    throw new Error("شناسه سفارش معتبر نیست.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}/receipt-link`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${sessionId}`,
      },
    },
  );

  const result = (await response.json()) as CreateReceiptLinkResponse;

  if (
    !response.ok ||
    !result.success ||
    !result.receipt?.botUrl
  ) {
    throw new Error(
      result.message || "ساخت لینک ارسال رسید ناموفق بود.",
    );
  }

  return result;
}
