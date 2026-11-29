
import { getTelegramInitData, isTelegramSdkReady } from "./init";

const API_BASE_URL = "https://original-net-api.mute-king-746a.workers.dev";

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
        result.message || `Authentication failed (${response.status})`
      );
    }

    console.info("[Original Net] Telegram authentication successful.");

    return result as TelegramAuthResponse;
  } catch (error) {
    console.error(
      "[Original Net] Telegram authentication failed:",
      error
    );

    throw error;
  }
}
