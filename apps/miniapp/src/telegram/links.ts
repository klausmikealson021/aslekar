
import {
  openLink,
  openTelegramLink,
} from "@tma.js/sdk-react";

/**
 * بازکردن لینک‌های تلگرام
 */
export function openTelegramUrl(url: string): void {
  if (openTelegramLink.isAvailable()) {
    openTelegramLink(url);
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * بازکردن لینک‌های خارجی
 */
export function openExternalUrl(url: string): void {
  if (openLink.isAvailable()) {
    openLink(url);
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
}
