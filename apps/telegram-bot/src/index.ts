
import { Bot, InlineKeyboard, webhookCallback } from "grammy";
import { richBlocks } from "./core/messaging/blocks.js";
import {
  buildRichMessage,
  replyRichMessage,
} from "./core/messaging/rich-message.js";

interface Env {
  BOT_TOKEN: string;
  WEBHOOK_SECRET: string;
  API_BASE_URL: string;
  TELEGRAM_BOT_API_SECRET: string;
}


interface ReceiptValidationResponse {
  success: boolean;
  message?: string;
  data?: {
    order: {
      id: string;
      orderNumber: string;
      status: string;
      currencyCode: string;
      totalAmount: number;
    };
    payment: {
      id: string;
      status: string;
      amount: number;
      currencyCode: string;
    };
    receiptToken: {
      id: string;
      expiresAt: number;
    };
  };
}

async function validateReceiptToken(
  env: Env,
  token: string,
  telegramUserId: string,
): Promise<ReceiptValidationResponse> {
  const response = await fetch(
    `${env.API_BASE_URL}/internal/telegram-bot/receipts/validate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
      },
      body: JSON.stringify({
        token,
        telegramUserId,
      }),
    },
  );

  const result =
    (await response.json()) as ReceiptValidationResponse;

  if (!response.ok) {
    return {
      success: false,
      message: result.message ?? "Receipt validation failed.",
    };
  }

  return result;
}


function createBot(token: string, env: Env) {
  const bot = new Bot(token);

  
bot.command("start", async (ctx) => {
  const startPayload = ctx.match.trim();

  // Receipt deep link
  if (startPayload.startsWith("receipt_")) {
    const token = startPayload.slice("receipt_".length);

    if (!/^[a-fA-F0-9]{48}$/.test(token)) {
      await ctx.reply("لینک رسید نامعتبر است یا ساختار درستی ندارد.");
      return;
    }

    if (!ctx.from) {
      await ctx.reply("امکان شناسایی حساب تلگرام شما وجود ندارد.");
      return;
    }

    await ctx.reply("در حال بررسی لینک سفارش شما...");

    try {
      const result = await validateReceiptToken(
        env,
        token,
        String(ctx.from.id),
      );

      if (!result.success || !result.data) {
        await ctx.reply(
          result.message ?? "این لینک معتبر نیست یا اعتبار آن به پایان رسیده است.",
        );
        return;
      }

      await ctx.reply(
        [
          "✅ لینک سفارش با موفقیت تأیید شد.",
          "",
          `شماره سفارش: ${result.data.order.orderNumber}`,
          "",
          "سفارش شما شناسایی شد.",
          "مرحله دریافت تصویر رسید در حال تکمیل است.",
        ].join("\n"),
      );

    } catch (error) {
      console.error("Receipt validation request failed:", error);

      await ctx.reply(
        "ارتباط با سامانه سفارش‌ها موقتاً برقرار نشد. لطفاً کمی بعد دوباره تلاش کنید.",
      );
    }

    return;
  }

  // Normal /start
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

    if (
  !env.BOT_TOKEN ||
  !env.WEBHOOK_SECRET ||
  !env.API_BASE_URL ||
  !env.TELEGRAM_BOT_API_SECRET
) {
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

    const bot = createBot(env.BOT_TOKEN, env);
    const handleUpdate = webhookCallback(bot, "cloudflare-mod");

    return handleUpdate(request);
  },
};
