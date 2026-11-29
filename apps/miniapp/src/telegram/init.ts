import { init, initData } from "@tma.js/sdk-react";

/**
 * Initializes Telegram Mini Apps SDK once when the application starts.
 *
 * The app can still run in a regular browser during local development.
 * In that case, Telegram launch parameters are unavailable and the SDK
 * initialization is skipped without blocking React from rendering.
 */
let isTelegramSdkReady = false;

try {
  init();
  initData.restore();
  isTelegramSdkReady = true;

  console.info("[Original Net] Telegram SDK initialized.");
} catch (error) {
  console.info(
    "[Original Net] Telegram SDK is unavailable. The app is running outside Telegram.",
    error
  );
}

export { isTelegramSdkReady };
