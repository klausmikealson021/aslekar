
import { init, initData } from "@tma.js/sdk-react";

/**
 * وضعیت راه‌اندازی Telegram SDK
 */
let isTelegramSdkReady = false;

try {
  init();
  initData.restore();

  isTelegramSdkReady = true;

  console.info("[Original Net] Telegram SDK initialized.");
} catch (error) {
  console.info(
    "[Original Net] Telegram SDK is unavailable or init data is missing.",
    error
  );
}

/**
 * دریافت اطلاعات خام و امضاشده تلگرام.
 *
 * این مقدار باید بدون تغییر به API ارسال شود
 * تا سرور اعتبار آن را بررسی کند.
 */
export function getTelegramInitData(): string | undefined {
  if (!isTelegramSdkReady) {
    return undefined;
  }

  return initData.raw();
}

/**
 * دریافت اطلاعات قابل نمایش کاربر.
 *
 * این اطلاعات فقط برای نمایش در رابط کاربری هستند
 * و نباید به‌عنوان هویت تأییدشده استفاده شوند.
 */
export function getTelegramUserPreview() {
  if (!isTelegramSdkReady) {
    return null;
  }

  const user = initData.user();

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    username: user.username,
    languageCode: user.language_code,
    isPremium: user.is_premium,
    isBot: user.is_bot,
    photoUrl: user.photo_url,
    addedToAttachmentMenu: user.added_to_attachment_menu,
    allowsWriteToPm: user.allows_write_to_pm,
  };
}

export { isTelegramSdkReady };
