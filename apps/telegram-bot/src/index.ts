
import { Bot, InlineKeyboard, webhookCallback } from "grammy";
import { richBlocks } from "./core/messaging/blocks.js";
import {
  buildRichMessage,
  replyRichMessage,
} from "./core/messaging/rich-message.js";

interface Env {
  BOT_TOKEN: string;
  WEBHOOK_SECRET: string;
}

function createBot(token: string) {
  const bot = new Bot(token);

  bot.command("start", async (ctx) => {
    const keyboard = new InlineKeyboard().url(
      "ارتباط با پشتیبانی",
      "https://t.me/mikealson_og",
    );

    await ctx.reply("به اکوسیستم ORIGINAL NET خوش آمدید!", {
      reply_markup: keyboard,
    });
  });

  bot.command("rich_test", async (ctx) => {
    const message = buildRichMessage([
      richBlocks.heading("آزمایش پیام Rich", 1),
      richBlocks.paragraph("این پیام برای بررسی قابلیت‌های قالب‌بندی تلگرام است."),
      richBlocks.divider(),
      richBlocks.quote("این یک نقل‌قول آزمایشی است."),
      richBlocks.expandableQuote("این یک نقل‌قول بازشونده آزمایشی است."),
      richBlocks.pullQuote("این یک نقل‌قول برجسته آزمایشی است."),
      richBlocks.formula("a + b = c"),
      richBlocks.list([
        {
          label: "قابلیت اول",
          blocks: [richBlocks.paragraph("متن آزمایشی اول")],
        },
        {
          label: "قابلیت دوم",
          blocks: [richBlocks.paragraph("متن آزمایشی دوم")],
        },
      ]),
      richBlocks.table([
        [
          { text: "عنوان", isHeader: true },
          { text: "وضعیت", isHeader: true },
        ],
        [
          { text: "Rich Message" },
          { text: "آزمایشی" },
        ],
      ]),
      richBlocks.footer("پایان آزمایش"),
    ]);

    await replyRichMessage(ctx, message);
  });

  return bot;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "GET") {
      return new Response("ORIGINAL NET Telegram Bot is running.");
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
      });
    }

    if (!env.BOT_TOKEN || !env.WEBHOOK_SECRET) {
      return new Response("Bot configuration is incomplete.", {
        status: 500,
      });
    }

    const receivedSecret = request.headers.get(
      "X-Telegram-Bot-Api-Secret-Token",
    );

    if (receivedSecret !== env.WEBHOOK_SECRET) {
      return new Response("Unauthorized", {
        status: 401,
      });
    }

    const bot = createBot(env.BOT_TOKEN);
    const handleUpdate = webhookCallback(bot, "cloudflare-mod");

    return handleUpdate(request);
  },
};
