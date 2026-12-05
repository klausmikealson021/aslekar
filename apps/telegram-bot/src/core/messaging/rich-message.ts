
import type { Context } from "grammy";
import type {
  InputRichBlock,
  InputRichMessage,
} from "grammy/types";

/**
 * Shared options for all rich messages.
 */
export interface RichMessageOptions {
  isRtl?: boolean;
}

/**
 * Creates a Telegram Rich Message using the official Bot API structure.
 */
export function buildRichMessage(
  blocks: InputRichBlock[],
  options: RichMessageOptions = {},
): InputRichMessage {
  return {
    blocks,
    is_rtl: options.isRtl ?? true,
  };
}

/**
 * Sends a rich message as a reply to the current chat.
 */
export async function replyRichMessage(
  ctx: Context,
  message: InputRichMessage,
) {
  return ctx.replyWithRichMessage(message);
}

/**
 * Sends a rich message to a specific chat.
 */
export async function sendRichMessage(
  ctx: Context,
  chatId: number | string,
  message: InputRichMessage,
) {
  return ctx.api.sendRichMessage(chatId, message);
}
