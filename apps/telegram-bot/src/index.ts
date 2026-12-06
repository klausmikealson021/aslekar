import {
  Bot,
  InlineKeyboard,
  InputFile,
  webhookCallback,
  type Context,
} from "grammy";

import tomanPaymentImage from "../payment-assets/toman.png";
import gramPaymentImage from "../payment-assets/gram.png";

import { richBlocks } from "./core/messaging/blocks.js";

import {
  buildRichMessage,
  replyRichMessage,
} from "./core/messaging/rich-message.js";

interface Env {
  BOT_TOKEN: string;
  WEBHOOK_SECRET: string;
  API: {
    fetch: (request: Request | string, init?: RequestInit) => Promise<Response>;
  };
  TELEGRAM_BOT_API_SECRET: string;
  RECEIPT_ARCHIVE_CHAT_ID: string;
}

interface ReceiptOrder {
  id: string;
  orderNumber: string;
  status: string;
  currencyCode: string;
  totalAmount: number;
}

interface ReceiptValidationResponse {
  success: boolean;
  message?: string;
  data?: {
    order: ReceiptOrder;
    payment: {
      id: string;
      status: string;
      amount: number;
      currencyCode: string;
    };
    paymentDetails:
      | {
          method: "card_to_card";
          cardNumber: string;
          cardholder: string;
        }
      | {
          method: "crypto";
          walletAddress: string;
          memo: string;
        }
      | null;
    receiptToken: {
      id: string;
      expiresAt: number;
    };
  };
}

interface ReceiptPendingResponse {
  success: boolean;
  message?: string;
  data?: {
    pending: boolean;
    expiresAt?: number;
    order?: ReceiptOrder;
    payment?: {
      id: string;
      status: string;
      amount: number;
      currencyCode: string;
    };
  };
}

interface ReceiptSubmitResponse {
  success: boolean;
  message?: string;
}

interface ArchivedTelegramMessage {
  message_id: number;
  photo?: Array<{
    file_id: string;
    file_unique_id: string;
  }>;
  document?: {
    file_id: string;
    file_unique_id: string;
  };
}

type ArchiveSender = (
  chatId: string,
  caption: string,
) => Promise<ArchivedTelegramMessage>;

const MAX_RECEIPT_FILE_SIZE = 20 * 1024 * 1024;

async function validateReceiptToken(
  env: Env,
  token: string,
  telegramUserId: string,
): Promise<ReceiptValidationResponse> {
  const response = await env.API.fetch(
    "https://api.internal/internal/telegram-bot/receipts/validate",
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

  const result = (await response.json()) as ReceiptValidationResponse;

  if (!response.ok) {
    return {
      success: false,
      message: result.message ?? "Receipt validation failed.",
    };
  }

  return result;
}

async function getPendingReceipt(
  env: Env,
  telegramUserId: string,
): Promise<ReceiptPendingResponse> {
  const response = await env.API.fetch(
    "https://api.internal/internal/telegram-bot/receipts/pending",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
      },
      body: JSON.stringify({
        telegramUserId,
      }),
    },
  );

  const result = (await response.json()) as ReceiptPendingResponse;

  if (!response.ok) {
    return {
      success: false,
      message: result.message ?? "Could not check receipt session.",
    };
  }

  return result;
}

async function submitReceipt(
  env: Env,
  telegramUserId: string,
  fileId: string,
  fileUniqueId: string,
  archiveMessageId: number,
): Promise<ReceiptSubmitResponse> {
  const response = await env.API.fetch(
    "https://api.internal/internal/telegram-bot/receipts/submit",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
      },
      body: JSON.stringify({
        telegramUserId,
        fileId,
        fileUniqueId,
        archiveChatId: env.RECEIPT_ARCHIVE_CHAT_ID,
        archiveMessageId,
      }),
    },
  );

  const result = (await response.json()) as ReceiptSubmitResponse;

  if (!response.ok) {
    return {
      success: false,
      message: result.message ?? "Receipt submission failed.",
    };
  }

  return result;
}

async function processReceiptUpload(
  ctx: Context,
  env: Env,
  mediaType: "photo" | "document",
  sendToArchive: ArchiveSender,
) {
  if (!ctx.from || ctx.chat?.type !== "private") {
    return;
  }

  const telegramUserId = String(ctx.from.id);

  let pending: ReceiptPendingResponse;

  try {
    pending = await getPendingReceipt(env, telegramUserId);
  } catch (error) {
    console.error("Pending receipt lookup failed:", error);

    await ctx.reply(
      "ارتباط با سامانه سفارش‌ها برقرار نشد. لطفاً کمی بعد دوباره تلاش کنید.",
    );

    return;
  }

  if (!pending.success || !pending.data?.pending || !pending.data.order) {
    await ctx.reply(
      "در حال حاضر سفارش فعالی برای دریافت رسید وجود ندارد.\n\nلطفاً از صفحه سفارش‌ها، لینک ارسال رسید را دوباره باز کنید.",
    );

    return;
  }

  if (!env.RECEIPT_ARCHIVE_CHAT_ID) {
    console.error("Receipt archive chat ID is missing.");

    await ctx.reply("سامانه دریافت رسید موقتاً در دسترس نیست.");

    return;
  }

  let archivedMessage: ArchivedTelegramMessage | null = null;

  try {
    const orderNumber = pending.data.order.orderNumber;

    const caption = [
      "ORIGINAL NET | PAYMENT RECEIPT",
      "",
      `Order: ${orderNumber}`,
      `Telegram User ID: ${telegramUserId}`,
      `Media Type: ${mediaType}`,
    ].join("\n");

    archivedMessage = await sendToArchive(env.RECEIPT_ARCHIVE_CHAT_ID, caption);

    const archivedMedia =
      mediaType === "photo"
        ? archivedMessage.photo?.[archivedMessage.photo.length - 1]
        : archivedMessage.document;

    if (!archivedMedia?.file_id || !archivedMedia.file_unique_id) {
      throw new Error("Archived Telegram media metadata is missing.");
    }

    const result = await submitReceipt(
      env,
      telegramUserId,
      archivedMedia.file_id,
      archivedMedia.file_unique_id,
      archivedMessage.message_id,
    );

    if (!result.success) {
      throw new Error(result.message ?? "Receipt submission failed.");
    }

    await ctx.reply(
      [
        "✅ رسید پرداخت با موفقیت دریافت شد.",
        "",
        `شماره سفارش: ${orderNumber}`,
        "",
        "رسید شما برای بررسی ثبت شد.",
      ].join("\n"),
    );
  } catch (error) {
    console.error("Receipt upload failed:", error);

    if (archivedMessage) {
      try {
        await ctx.api.deleteMessage(
          env.RECEIPT_ARCHIVE_CHAT_ID,
          archivedMessage.message_id,
        );
      } catch (cleanupError) {
        console.error(
          "Could not remove archived receipt after failure:",
          cleanupError,
        );
      }
    }

    await ctx.reply(
      "ثبت رسید با مشکل مواجه شد. لطفاً کمی بعد دوباره تلاش کنید.",
    );
  }
}

function createBot(token: string, env: Env) {
  const bot = new Bot(token);

  // ==========================================
  // PRIVATE BOT USER TRACKING
  // ==========================================

  bot.use(async (ctx, next) => {
    const user = ctx.from;
    const chat = ctx.chat;

    if (user && chat?.type === "private") {
      try {
        const response = await env.API.fetch(
          "https://api.internal/internal/telegram-bot/subscribers/upsert",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
            },
            body: JSON.stringify({
              telegramUserId: String(user.id),
              chatId: String(chat.id),

              username: user.username ?? null,
              firstName: user.first_name ?? null,
              lastName: user.last_name ?? null,
              languageCode: user.language_code ?? null,

              isMessage: Boolean(ctx.message),
            }),
          },
        );

        if (!response.ok) {
          const errorText = await response.text();

          console.error(
            "Subscriber tracking API error:",
            response.status,
            errorText,
          );
        }
      } catch (error) {
        console.error("Subscriber tracking request failed:", error);
      }
    }

    await next();
  });

  // ==========================================
  // START COMMAND
  // ==========================================

  bot.command("start", async (ctx) => {
    const startPayload = ctx.match.trim();

    if (startPayload.startsWith("receipt_")) {
      const token = startPayload.slice("receipt_".length);

      if (!/^[a-fA-F0-9]{48}$/.test(token)) {
        await ctx.reply("لینک رسید نامعتبر است یا ساختار درستی ندارد.");

        return;
      }

      if (!ctx.from || ctx.chat?.type !== "private") {
        await ctx.reply("لطفاً لینک رسید را در گفتگوی خصوصی ربات باز کنید.");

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
            result.message ??
              "این لینک معتبر نیست یا اعتبار آن به پایان رسیده است.",
          );

          return;
        }

        const payment = result.data.payment;
        const details = result.data.paymentDetails;

        if (!details) {
          await ctx.reply(
            "اطلاعات مقصد پرداخت در دسترس نیست. لطفاً با پشتیبانی تماس بگیرید.",
          );
          return;
        }

        const amount = `${payment.amount.toLocaleString("en-US")} ${
          payment.currencyCode === "TMN" ? "تومان" : "GRAM"
        }`;

        const paymentMessage = buildRichMessage([
          richBlocks.heading("💳 اطلاعات پرداخت | ORIGINAL NET", 1),

          {
            type: "photo",
            photo: {
              type: "photo",
              media: new InputFile(
                new Uint8Array(
                  details.method === "card_to_card"
                    ? tomanPaymentImage
                    : gramPaymentImage,
                ),
                details.method === "card_to_card" ? "toman.png" : "gram.png",
              ),
            },
            caption: {
              text: `شماره سفارش: ${result.data.order.orderNumber}`,
            },
          },

          richBlocks.heading(`💰 مبلغ قابل پرداخت: ${amount}`, 2),

          richBlocks.expandableQuote(
            [
              `شماره سفارش: ${result.data.order.orderNumber}`,
              `روش پرداخت: ${details.method === "card_to_card" ? "کارت‌به‌کارت" : "GRAM"}`,
              `مبلغ: ${amount}`,
            ].join("\n"),
          ),

          richBlocks.table([
            [
              { text: "مشخصات مقصد", isHeader: true },
              { text: "مقدار", isHeader: true },
            ],
            ...(details.method === "card_to_card"
              ? [
                  [{ text: "شماره کارت" }, { text: details.cardNumber }],
                  [{ text: "صاحب کارت" }, { text: details.cardholder }],
                ]
              : [
                  [{ text: "آدرس کیف پول" }, { text: details.walletAddress }],
                  [{ text: "Memo" }, { text: details.memo }],
                ]),
          ]),

          richBlocks.divider(),

          {
            type: "buttons",
            buttons: [
              {
                text: "پشتیبانی",
                url: "https://t.me/mikealson_og",
                style: "success",
              },
              {
                text: "کانال اصلی",
                url: "https://t.me/orgnetco",
                style: "primary",
              },
            ],
          },

          richBlocks.footer("ORIGINAL NET • پرداخت امن و شفاف"),
        ]);

        const receiptKeyboard = new InlineKeyboard()
          .text("✅ پرداخت کردم و ثبت رسید", "receipt:submit")
          .row()
          .text("❔ راهنمای ارسال رسید", "receipt:help");

        await ctx.replyWithRichMessage(paymentMessage, {
          reply_markup: receiptKeyboard,
        });
      } catch (error) {
        console.error("Receipt validation request failed:", error);

        await ctx.reply(
          "ارتباط با سامانه سفارش‌ها موقتاً برقرار نشد. لطفاً کمی بعد دوباره تلاش کنید.",
        );
      }

      return;
    }

    const keyboard = new InlineKeyboard().url(
      "ارتباط با پشتیبانی",
      "https://t.me/mikealson_og",
    );

    await ctx.reply("به اکوسیستم ORIGINAL NET خوش آمدید!", {
      reply_markup: keyboard,
    });
  });

  // ==========================================
  // RECEIPT CALLBACK BUTTONS
  // ==========================================

  bot.callbackQuery("receipt:submit", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.reply(
      [
        "✅ برای ثبت رسید آماده‌ایم.",
        "",
        "لطفاً تصویر رسید پرداخت یا فایل PDF آن را همین‌جا ارسال کن.",
        "",
        "⚠️ فقط عکس یا PDF قابل قبول است.",
        "حداکثر حجم فایل: ۲۰ مگابایت",
        "",
        "پس از ارسال، رسید به‌صورت خودکار برای بررسی ثبت می‌شود.",
      ].join("\n"),
    );
  });

  bot.callbackQuery("receipt:help", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.reply(
      [
        "📋 راهنمای ارسال رسید پرداخت",
        "",
        "۱. ابتدا مبلغ نمایش‌داده‌شده را پرداخت کن.",
        "۲. از رسید پرداخت عکس بگیر یا فایل PDF آن را آماده کن.",
        "۳. عکس یا PDF را مستقیماً در همین گفت‌وگو ارسال کن.",
        "",
        "حداکثر حجم فایل: ۲۰ مگابایت",
        "",
        "پس از ارسال موفق، پیام ثبت رسید را دریافت می‌کنی.",
      ].join("\n"),
    );
  });

  // ==========================================
  // PHOTO RECEIPT
  // ==========================================

  bot.on("message:photo", async (ctx) => {
    const photos = ctx.message.photo;
    const photo = photos[photos.length - 1];

    if (!photo) {
      await ctx.reply("تصویر ارسالی معتبر نیست. لطفاً دوباره ارسال کنید.");

      return;
    }

    if (
      typeof photo.file_size === "number" &&
      photo.file_size > MAX_RECEIPT_FILE_SIZE
    ) {
      await ctx.reply(
        "حجم تصویر رسید بیش از حد مجاز است. لطفاً تصویر کوچک‌تری ارسال کنید.",
      );

      return;
    }

    await processReceiptUpload(ctx, env, "photo", (chatId, caption) =>
      ctx.api.sendPhoto(chatId, photo.file_id, { caption }),
    );
  });

  // ==========================================
  // DOCUMENT RECEIPT
  // ==========================================

  bot.on("message:document", async (ctx) => {
    const document = ctx.message.document;

    const mimeType = document.mime_type?.toLowerCase() ?? "";

    const isAllowedType =
      mimeType.startsWith("image/") || mimeType === "application/pdf";

    if (!isAllowedType) {
      await ctx.reply(
        "فقط فایل تصویری یا PDF برای رسید پرداخت پذیرفته می‌شود.",
      );

      return;
    }

    if (
      typeof document.file_size === "number" &&
      document.file_size > MAX_RECEIPT_FILE_SIZE
    ) {
      await ctx.reply(
        "حجم فایل رسید بیش از حد مجاز است. حداکثر حجم مجاز ۲۰ مگابایت است.",
      );

      return;
    }

    await processReceiptUpload(ctx, env, "document", (chatId, caption) =>
      ctx.api.sendDocument(chatId, document.file_id, { caption }),
    );
  });

  // ==========================================
  // RICH MESSAGE TEST
  // ==========================================

  bot.command("rich_test", async (ctx) => {
    const message = buildRichMessage([
      richBlocks.heading("آزمایش پیام Rich", 1),

      richBlocks.paragraph(
        "این پیام برای بررسی قابلیت‌های قالب‌بندی تلگرام است.",
      ),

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
        [{ text: "Rich Message" }, { text: "آزمایشی" }],
      ]),

      richBlocks.footer("پایان آزمایش"),
    ]);

    await replyRichMessage(ctx, message);
  });

  return bot;
}

// ==========================================
// CLOUDFLARE WORKER
// ==========================================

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
      !env.TELEGRAM_BOT_API_SECRET ||
      !env.RECEIPT_ARCHIVE_CHAT_ID
    ) {
      return new Response("Bot configuration is incomplete.", { status: 500 });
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
