import { getTelegramInitData, isTelegramSdkReady } from "./init";

export const API_BASE_URL =
  "https://original-net-api-production.mute-king-746a.workers.dev";

export interface TelegramAuthUser {
  id: number;
  firstName?: string;
  lastName?: string;
  username?: string;
  languageCode?: string;
  isPremium?: boolean;
  photoUrl?: string;
}

export interface TelegramAuthResponse {
  success: boolean;
  authenticated: boolean;
  sessionId: string;
  authDate: number;
  user: TelegramAuthUser;
}

export interface TelegramProfile {
  telegramUserId: string;
  publicId: string | null;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  languageCode: string | null;
  photoUrl: string | null;
  profileHeaderImage: string | null;
  isPremium: boolean | null;
  isOwner: boolean;
  purchasedStars: number;
  createdAt: string | null;
}

export interface TelegramProfileResponse {
  success: boolean;
  profile: TelegramProfile;
}

export interface RecentOrderItem {
  id: string;
  productType: string;
  productTitle: string;
  quantity: number;
  totalPrice: number;
  currencyCode: string;
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  currencyCode: string;
  totalAmount: number;
  createdAt: string;
  completedAt: string | null;
  items: RecentOrderItem[];
}

export interface RecentOrdersResponse {
  success: boolean;
  data: {
    orders: RecentOrder[];
  };
}

export async function fetchRecentOrders(
  sessionId: string,
): Promise<RecentOrder[]> {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sessionId}`,
    },
  });

  const result = (await response.json()) as RecentOrdersResponse;

  if (!response.ok || !result.success || !result.data) {
    throw new Error(`Could not load recent orders (${response.status})`);
  }

  return result.data.orders;
}

export async function authenticateWithTelegram(): Promise<TelegramAuthResponse | null> {
  // خارج از محیط تلگرام نیازی به احراز هویت نیست.
  if (!isTelegramSdkReady) {
    return null;
  }

  const initData = getTelegramInitData();

  if (!initData) {
    console.info("[Original Net] Telegram init data is unavailable.");
    return null;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/telegram/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ initData }),
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.authenticated) {
      throw new Error(
        result.message || `Authentication failed (${response.status})`,
      );
    }

    console.info("[Original Net] Telegram authentication successful.");

    return result as TelegramAuthResponse;
  } catch (error) {
    console.error("[Original Net] Telegram authentication failed:", error);

    throw error;
  }
}

export async function fetchTelegramProfile(
  sessionId: string,
): Promise<TelegramProfile> {
  const response = await fetch(`${API_BASE_URL}/api/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${sessionId}`,
    },
  });

  const result = (await response.json()) as TelegramProfileResponse;

  if (!response.ok || !result.success || !result.profile) {
    throw new Error(`Could not load profile (${response.status})`);
  }

  return result.profile;
}

export interface OrderStatusHistoryItem {
  id: string;
  previousStatus: string | null;
  newStatus: string;
  changedBy: string;
  description: string | null;
  createdAt: string;
}

export interface OrderDetailsResponse {
  success: boolean;
  data: {
    order: {
      id: string;
      orderNumber: string;
      status: string;
      currencyCode: string;
      subtotal: number;
      discountAmount: number;
      totalAmount: number;
      paidAmount: number;
      refundedAmount: number;
      customerNote: string | null;
      createdAt: string;
      updatedAt: string;
      paidAt: string | null;
      completedAt: string | null;
    };
    items: RecentOrderItem[];
    statusHistory: OrderStatusHistoryItem[];
  };
}

export async function fetchOrderDetails(
  sessionId: string,
  orderId: string,
): Promise<OrderDetailsResponse["data"]> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${sessionId}`,
      },
    },
  );

  const result = (await response.json()) as OrderDetailsResponse;

  if (!response.ok || !result.success || !result.data) {
    throw new Error(`Could not load order details (${response.status})`);
  }

  return result.data;
}
