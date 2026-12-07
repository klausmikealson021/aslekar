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
  sendRichMessage,
} from "./core/messaging/rich-message.js";

import type { D1Database } from "@cloudflare/workers-types";

import { initWasm, Resvg } from "@resvg/resvg-wasm";
import resvgWasm from "@resvg/resvg-wasm/index_bg.wasm";

import amiriFont from "../payment-assets/fonts/Amiri-Regular.ttf";
import jomhuriaFont from "../payment-assets/fonts/Jomhuria-Regular.ttf";

const invoiceFonts = [new Uint8Array(amiriFont), new Uint8Array(jomhuriaFont)];

let resvgInitialization: Promise<void> | null = null;

async function renderInvoiceToPng(svg: string): Promise<Uint8Array> {
  if (!resvgInitialization) {
    resvgInitialization = initWasm(resvgWasm);
  }

  await resvgInitialization;

  const renderer = new Resvg(svg, {
    font: {
      fontBuffers: invoiceFonts,
      loadSystemFonts: false,
    },
    fitTo: {
      mode: "width",
      value: 1200,
    },
  });

  const rendered = renderer.render();

  try {
    return rendered.asPng();
  } finally {
    rendered.free();
    renderer.free();
  }
}

interface Env {
  BOT_TOKEN: string;
  DB: D1Database;
  WEBHOOK_SECRET: string;
  API: {
    fetch: (request: Request | string, init?: RequestInit) => Promise<Response>;
  };
  TELEGRAM_BOT_API_SECRET: string;
  RECEIPT_ARCHIVE_CHAT_ID: string;
  RECEIPT_REVIEW_CHAT_ID: string;
  BOT_OWNER_TELEGRAM_ID: string;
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

interface ReceiptReviewDetails {
  orderNumber: string;
  customerName: string;
  customerUsername: string | null;
  customerNote: string | null;
  currencyCode: string;
  totalAmount: number;
  createdAt: number;
  items: Array<{
    productType: string;
    productTitle: string;
    quantity: number;
    productSnapshot: string;
    recipientUsername: string | null;
  }>;
}

function getRecipientUsername(productSnapshot: string): string | null {
  try {
    const snapshot = JSON.parse(productSnapshot) as {
      recipientUsername?: unknown;
    };

    return typeof snapshot.recipientUsername === "string"
      ? snapshot.recipientUsername
      : null;
  } catch {
    return null;
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatInvoiceDate(timestamp: number): string {
  const date = new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp);

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(date);
}

function formatInvoiceAmount(amount: number, currencyCode: string): string {
  const currency =
    currencyCode === "TMN"
      ? "تومان"
      : currencyCode === "GRAM"
        ? "GRAM"
        : currencyCode;

  return `${amount.toLocaleString("en-US")} ${currency}`;
}

async function getReceiptReviewDetails(
  env: Env,
  orderId: string,
): Promise<ReceiptReviewDetails | null> {
  const order = await env.DB.prepare(
    `
    SELECT
      o.order_number AS orderNumber,
      o.currency_code AS currencyCode,
      o.total_amount AS totalAmount,
      o.customer_note AS customerNote,
      o.created_at AS createdAt,
      u.first_name AS firstName,
      u.last_name AS lastName,
      u.username AS customerUsername
    FROM orders o
    LEFT JOIN telegram_miniapp_users u
      ON u.telegram_user_id = o.telegram_user_id
    WHERE o.id = ?
    LIMIT 1
  `,
  )
    .bind(orderId)
    .first<{
      orderNumber: string;
      currencyCode: string;
      totalAmount: number;
      customerNote: string | null;
      createdAt: number;
      firstName: string | null;
      lastName: string | null;
      customerUsername: string | null;
    }>();

  if (!order) return null;

  const result = await env.DB.prepare(
    `
    SELECT
      product_type AS productType,
      product_title AS productTitle,
      quantity,
      product_snapshot AS productSnapshot
    FROM order_items
    WHERE order_id = ?
  `,
  )
    .bind(orderId)
    .all<Omit<ReceiptReviewDetails["items"][number], "recipientUsername">>();

  return {
    orderNumber: order.orderNumber,
    customerName:
      [order.firstName, order.lastName].filter(Boolean).join(" ") ||
      "کاربر تلگرام",
    customerUsername: order.customerUsername,
    customerNote: order.customerNote,
    currencyCode: order.currencyCode,
    totalAmount: order.totalAmount,
    createdAt: order.createdAt,
    items: result.results.map((item) => ({
      ...item,
      recipientUsername: getRecipientUsername(item.productSnapshot),
    })),
  };
}

async function createReceiptInvoice(
  details: ReceiptReviewDetails,
): Promise<Uint8Array> {
  const width = 900;
  const rowHeight = 105;
  const itemsHeight = details.items.length * rowHeight;
  const height = 650 + itemsHeight;

  const productRows = details.items
    .map((item, index) => {
      const y = 390 + index * rowHeight;

      return `
        <text x="820" y="${y}" class="product">
          ${escapeXml(item.productTitle)}
        </text>
        <text x="820" y="${y + 38}" class="detail">
          تعداد: ${item.quantity}
        </text>
        <text x="80" y="${y + 38}" class="detail" text-anchor="start">
          ${escapeXml(item.recipientUsername ? `@${item.recipientUsername}` : "ثبت نشده")}
        </text>
        <line x1="80" y1="${y + 65}" x2="820" y2="${y + 65}" stroke="#353535"/>
      `;
    })
    .join("");

  const note = details.customerNote?.trim()
    ? escapeXml(details.customerNote)
    : "بدون توضیحات";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${width}" height="${height}"
         viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#17191d"/>
          <stop offset="100%" stop-color="#090a0c"/>
        </linearGradient>
      </defs>

      <rect width="100%" height="100%" rx="28" fill="url(#bg)"/>
      <rect x="20" y="20" width="860" height="${height - 40}"
            rx="22" fill="none" stroke="#a9a9a9" stroke-opacity=".35"/>

      <text x="450" y="100" text-anchor="middle"
            fill="#ffffff" font-size="58"
            font-family="Jomhuria">فاکتور سفارش</text>

      <text x="450" y="155" text-anchor="middle"
            fill="#aaaaaa" font-size="23"
            font-family="Amiri">ORIGINAL NET</text>

      <line x1="80" y1="190" x2="820" y2="190" stroke="#555"/>

      <g fill="#eeeeee" font-size="27" font-family="Amiri">
        <text x="820" y="245">شماره سفارش: ${escapeXml(details.orderNumber)}</text>
        <text x="820" y="295">نام سفارش‌دهنده: ${escapeXml(details.customerName)}</text>
        <text x="820" y="345">تاریخ: ${escapeXml(formatInvoiceDate(details.createdAt))}</text>
      </g>

      ${productRows}

      <line x1="80" y1="${430 + itemsHeight}" x2="820"
            y2="${430 + itemsHeight}" stroke="#777"/>

      <text x="820" y="${490 + itemsHeight}"
            fill="#aaaaaa" font-size="27" font-family="Amiri">
        مبلغ پرداختی
      </text>

      <text x="80" y="${490 + itemsHeight}"
            fill="#ffffff" font-size="32" font-family="Amiri"
            text-anchor="start">
        ${escapeXml(formatInvoiceAmount(details.totalAmount, details.currencyCode))}
      </text>

      <text x="820" y="${550 + itemsHeight}"
            fill="#aaaaaa" font-size="24" font-family="Amiri">
        توضیحات: ${note}
      </text>

      <text x="450" y="${height - 55}" text-anchor="middle"
            fill="#777777" font-size="20" font-family="Amiri">
        ORIGINAL NET • PAYMENT REVIEW
      </text>
    </svg>
  `;

  return renderInvoiceToPng(svg);
}

function buildReceiptReviewMessage(details: ReceiptReviewDetails) {
  const rows = details.items.map((item) => [
    { text: item.productTitle },
    { text: String(item.quantity) },
    {
      text: item.recipientUsername ? `@${item.recipientUsername}` : "ثبت نشده",
    },
  ]);

  return buildRichMessage([
    richBlocks.heading("بررسی واریزی جدید"),
    richBlocks.paragraph(`شماره سفارش: ${details.orderNumber}`),
    richBlocks.paragraph(`سفارش‌دهنده: ${details.customerName}`),
    richBlocks.paragraph(
      `نام کاربری: ${
        details.customerUsername ? `@${details.customerUsername}` : "ثبت نشده"
      }`,
    ),
    richBlocks.paragraph(`تاریخ ثبت: ${formatInvoiceDate(details.createdAt)}`),
    richBlocks.divider(),
    richBlocks.heading("جزئیات محصولات"),
    richBlocks.table([
      [
        { text: "محصول", isHeader: true },
        { text: "تعداد", isHeader: true },
        { text: "نام کاربری مقصد", isHeader: true },
      ],
      ...rows,
    ]),
    richBlocks.divider(),
    richBlocks.paragraph(
      `مبلغ قابل پرداخت: ${formatInvoiceAmount(
        details.totalAmount,
        details.currencyCode,
      )}`,
    ),
    richBlocks.paragraph(
      `توضیحات مشتری: ${details.customerNote?.trim() || "بدون توضیحات"}`,
    ),
  ]);
}

async function sendReceiptReviewNotification(
  ctx: Context,
  env: Env,
  orderId: string,
  details: ReceiptReviewDetails,
  archivedMessage: ArchivedTelegramMessage,
  mediaType: "photo" | "document",
): Promise<void> {
  if (!env.RECEIPT_REVIEW_CHAT_ID) {
    throw new Error("Receipt review chat ID is missing.");
  }

  const invoice = await createReceiptInvoice(details);
  const invoiceFile = new InputFile(invoice, "invoice.png");

  if (mediaType === "photo") {
    const receipt = archivedMessage.photo?.[archivedMessage.photo.length - 1];

    if (!receipt?.file_id) {
      throw new Error("Archived receipt photo is missing.");
    }

    await ctx.api.sendMediaGroup(env.RECEIPT_REVIEW_CHAT_ID, [
      {
        type: "photo",
        media: receipt.file_id,
      },
      {
        type: "photo",
        media: invoiceFile,
      },
    ]);
  } else {
    const receipt = archivedMessage.document;

    if (!receipt?.file_id) {
      throw new Error("Archived receipt document is missing.");
    }

    await ctx.api.sendDocument(env.RECEIPT_REVIEW_CHAT_ID, receipt.file_id);

    await ctx.api.sendPhoto(env.RECEIPT_REVIEW_CHAT_ID, invoiceFile);
  }

  const keyboard = new InlineKeyboard();

  addOrderButton(
    keyboard,
    "confirmApprove",
    `review:confirm:approve:${orderId}`,
  );

  keyboard.row();

  addOrderButton(keyboard, "rejectOrder", `review:confirm:reject:${orderId}`);

  await ctx.api.sendRichMessage(
    env.RECEIPT_REVIEW_CHAT_ID,
    buildReceiptReviewMessage(details),
    {
      reply_markup: keyboard,
    },
  );
}

const MAX_RECEIPT_FILE_SIZE = 20 * 1024 * 1024;

const RECEIPT_MESSAGE_EMOJIS = {
  invalidToken: { emoji: "⚠️", customEmojiId: "" },
  privateChat: { emoji: "🔒", customEmojiId: "" },
  checking: { emoji: "⏳", customEmojiId: "" },
  invalidLink: { emoji: "🔗", customEmojiId: "" },
  missingPaymentDetails: { emoji: "📭", customEmojiId: "" },
  connectionError: { emoji: "🌐", customEmojiId: "" },

  pendingLookupError: { emoji: "🌐", customEmojiId: "" },
  noActiveOrder: { emoji: "📭", customEmojiId: "" },
  archiveUnavailable: { emoji: "⚠️", customEmojiId: "" },
  uploadError: { emoji: "❌", customEmojiId: "" },
} as const;

async function replyBotError(
  ctx: Context,
  heading: string,
  message: string,
  emoji = "⚠️",
) {
  await ctx.replyWithRichMessage(
    buildRichMessage([
      richBlocks.heading(`${emoji} ${heading}`, 1),
      richBlocks.paragraph(message),
      richBlocks.divider(),
      richBlocks.footer(
        "ORIGINAL NET • در صورت تداوم مشکل با پشتیبانی تماس بگیرید",
      ),
    ]),
  );
}

async function replyReceiptStatus(
  ctx: Context,
  emoji: string,
  heading: string,
  message: string,
) {
  await replyBotError(ctx, heading, message, emoji);
}

function buildCustomerRejectionMessage(orderNumber: string, reason: string) {
  return buildRichMessage([
    richBlocks.heading("❌ رسید پرداخت تأیید نشد", 1),

    richBlocks.paragraph(
      "رسید پرداخت سفارش شما بررسی شد؛ اما متأسفانه امکان تأیید آن وجود نداشت.",
    ),

    richBlocks.divider(),

    richBlocks.paragraph("📋 مشخصات سفارش"),

    richBlocks.table([
      [
        { text: "عنوان", isHeader: true },
        { text: "اطلاعات", isHeader: true },
      ],
      [
        { text: "شماره سفارش" },
        {
          text: {
            type: "code",
            text: orderNumber,
          },
        },
      ],
      [{ text: "وضعیت رسید" }, { text: "❌ رد شده" }],
    ]),

    richBlocks.heading("📝 دلیل رد رسید", 2),

    richBlocks.quote(reason, "دلیل اعلام‌شده توسط واحد بررسی"),

    richBlocks.paragraph(
      "در صورت رفع مشکل، می‌توانید برای پیگیری و راهنمایی بیشتر با پشتیبانی ارتباط بگیرید.",
    ),

    richBlocks.footer("ORIGINAL NET • پشتیبانی و پیگیری سفارش"),
  ]);
}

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

    await replyReceiptStatus(
      ctx,
      RECEIPT_MESSAGE_EMOJIS.pendingLookupError.emoji,
      "اختلال در ارتباط",
      "ارتباط با سامانه سفارش‌ها برقرار نشد. لطفاً کمی بعد دوباره تلاش کنید.",
    );

    return;
  }

  if (!pending.success || !pending.data?.pending || !pending.data.order) {
    await replyReceiptStatus(
      ctx,
      RECEIPT_MESSAGE_EMOJIS.noActiveOrder.emoji,
      "سفارش فعالی یافت نشد",
      "در حال حاضر سفارش فعالی برای دریافت رسید وجود ندارد. لطفاً از صفحه سفارش‌ها، لینک ارسال رسید را دوباره باز کنید.",
    );

    return;
  }

  if (!env.RECEIPT_ARCHIVE_CHAT_ID) {
    console.error("Receipt archive chat ID is missing.");

    await replyReceiptStatus(
      ctx,
      RECEIPT_MESSAGE_EMOJIS.archiveUnavailable.emoji,
      "سامانه در دسترس نیست",
      "سامانه دریافت رسید موقتاً در دسترس نیست.",
    );

    return;
  }

  let archivedMessage: ArchivedTelegramMessage | null = null;

  try {
    const reviewDetails = await getReceiptReviewDetails(
      env,
      pending.data.order.id,
    );

    if (!reviewDetails) {
      throw new Error("Receipt review order details not found.");
    }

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

    if (archivedMessage) {
      try {
        await sendReceiptReviewNotification(
          ctx,
          env,
          pending.data.order.id,
          reviewDetails,
          archivedMessage,
          mediaType,
        );
      } catch (reviewError) {
        console.error("Receipt review notification failed:", reviewError);
      }
    }

    await ctx.replyWithRichMessage(
      buildRichMessage([
        richBlocks.heading("✅ رسید پرداخت دریافت شد", 1),

        richBlocks.table([
          [
            {
              text: "شماره سفارش",
              isHeader: true,
            },
          ],
          [
            {
              text: {
                type: "code",
                text: orderNumber,
              },
            },
          ],
        ]),

        {
          type: "buttons",
          buttons: [
            {
              text: "📋 کپی شماره سفارش",
              copy_text: {
                text: orderNumber,
              },
            },
          ],
        },

        richBlocks.footer("📨 رسید شما برای بررسی ثبت شد."),
      ]),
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

    await replyReceiptStatus(
      ctx,
      RECEIPT_MESSAGE_EMOJIS.uploadError.emoji,
      "خطا در ثبت رسید",
      "ثبت رسید با مشکل مواجه شد. لطفاً کمی بعد دوباره تلاش کنید.",
    );
  }
}

type MainMenuButtonConfig = {
  text: string;
  style?: "primary" | "success" | "danger";
  customEmojiId: string;
};

const MAIN_MENU_BUTTONS: Record<
  "support" | "guide" | "official" | "trust" | "tracking",
  MainMenuButtonConfig
> = {
  support: {
    text: "پشتیبانی",
    style: "success",
    customEmojiId: "5445372439397691719",
  },
  guide: {
    text: "راهنمای خرید",
    style: "primary",
    customEmojiId: "5447421246172069841",
  },
  official: {
    text: "کانال رسمی",
    style: "primary",
    customEmojiId: "5445163772706582819",
  },
  trust: {
    text: "کانال اعتماد",
    customEmojiId: "5444903695256941915",
  },
  tracking: {
    text: "پیگیری سفارش",
    style: "danger",
    customEmojiId: "5447387942995655277",
  },
};

function createMainMenuButton(button: MainMenuButtonConfig) {
  return {
    text: button.text,
    ...(button.style ? { style: button.style } : {}),
    ...(button.customEmojiId
      ? { icon_custom_emoji_id: button.customEmojiId }
      : {}),
  };
}

const MAIN_MENU_KEYBOARD = {
  keyboard: [
    [
      createMainMenuButton(MAIN_MENU_BUTTONS.support),
      createMainMenuButton(MAIN_MENU_BUTTONS.guide),
    ],
    [
      createMainMenuButton(MAIN_MENU_BUTTONS.official),
      createMainMenuButton(MAIN_MENU_BUTTONS.trust),
    ],
    [createMainMenuButton(MAIN_MENU_BUTTONS.tracking)],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

type OrderButtonKey =
  | "paymentApprove"
  | "reject"
  | "confirmApprove"
  | "rejectOrder"
  | "preparing"
  | "processing"
  | "completed";

const ORDER_BUTTONS = {
  paymentApprove: {
    label: "تأیید کردن",
    emoji: "✅",
    customEmojiId: "",
    style: "success",
  },
  reject: {
    label: "رد کردن",
    emoji: "❌",
    customEmojiId: "",
    style: "danger",
  },
  confirmApprove: {
    label: "تأیید می‌کنم",
    emoji: "✅",
    customEmojiId: "",
    style: "success",
  },
  rejectOrder: {
    label: "رد کردن سفارش",
    emoji: "❌",
    customEmojiId: "",
    style: "danger",
  },
  preparing: {
    label: "در حال آماده‌سازی",
    emoji: "🔵",
    customEmojiId: "",
    style: "primary",
  },
  processing: {
    label: "در حال انجام",
    emoji: "⚙️",
    customEmojiId: "",
    style: "primary",
  },
  completed: {
    label: "تکمیل سفارش",
    emoji: "✅",
    customEmojiId: "",
    style: "success",
  },
} as const;

function addOrderButton(
  keyboard: InlineKeyboard,
  key: OrderButtonKey,
  callbackData: string,
): InlineKeyboard {
  const button = ORDER_BUTTONS[key];

  const text = button.customEmojiId
    ? button.label
    : `${button.emoji} ${button.label}`;

  keyboard.text(text, callbackData).style(button.style);

  if (button.customEmojiId) {
    keyboard.icon(button.customEmojiId);
  }

  return keyboard;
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
        await replyReceiptStatus(
          ctx,
          RECEIPT_MESSAGE_EMOJIS.invalidToken.emoji,
          "لینک نامعتبر",
          "لینک رسید نامعتبر است یا ساختار درستی ندارد.",
        );
        return;
      }

      if (!ctx.from || ctx.chat?.type !== "private") {
        await replyReceiptStatus(
          ctx,
          RECEIPT_MESSAGE_EMOJIS.privateChat.emoji,
          "گفت‌وگوی خصوصی",
          "لطفاً لینک رسید را در گفت‌وگوی خصوصی ربات باز کنید.",
        );

        return;
      }

      await replyReceiptStatus(
        ctx,
        RECEIPT_MESSAGE_EMOJIS.checking.emoji,
        "در حال بررسی سفارش",
        "لطفاً چند لحظه منتظر بمانید.",
      );
      try {
        const result = await validateReceiptToken(
          env,
          token,
          String(ctx.from.id),
        );

        if (!result.success || !result.data) {
          await replyReceiptStatus(
            ctx,
            RECEIPT_MESSAGE_EMOJIS.invalidLink.emoji,
            "لینک قابل استفاده نیست",
            result.message ??
              "این لینک معتبر نیست یا اعتبار آن به پایان رسیده است.",
          );

          return;
        }

        const payment = result.data.payment;
        const details = result.data.paymentDetails;

        if (!details) {
          await replyReceiptStatus(
            ctx,
            RECEIPT_MESSAGE_EMOJIS.missingPaymentDetails.emoji,
            "اطلاعات پرداخت موجود نیست",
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

        await replyReceiptStatus(
          ctx,
          RECEIPT_MESSAGE_EMOJIS.connectionError.emoji,
          "اختلال در ارتباط",
          "ارتباط با سامانه سفارش‌ها موقتاً برقرار نشد. لطفاً کمی بعد دوباره تلاش کنید.",
        );
      }

      return;
    }

    const welcomeMessage = buildRichMessage([
      richBlocks.heading("🌑 به قلمرو ORIGINAL NET خوش آمدید", 1),

      richBlocks.paragraph("دروازه‌ای به دنیایی فراتر از یک فروشگاه معمولی؛"),

      richBlocks.paragraph("جایی که قدرت در انتخاب معنا پیدا می‌کند."),

      richBlocks.paragraph("هر مسیر بزرگ، با یک قدم آغاز می‌شود."),

      richBlocks.paragraph("اینجا دنیایی از خدمات دیجیتال در انتظار شماست."),

      richBlocks.paragraph(
        "⚔️ مسیر خود را انتخاب کنید و آغازگر تجربه‌ای متفاوت باشید.",
      ),

      richBlocks.divider(),

      {
        type: "buttons",
        buttons: [
          {
            text: "ارتباط با پشتیبانی",
            url: "https://t.me/mikealson_og",
          },
        ],
      },
    ]);

    const keyboard = new InlineKeyboard()
      .webApp("⚔️ ورود به قلمرو", "https://aslekar-dv1.pages.dev/")
      .style("primary");

    await ctx.replyWithRichMessage(welcomeMessage, {
      reply_markup: keyboard,
    });

    await ctx.reply("برای دسترسی سریع، از منوی زیر استفاده کنید:", {
      reply_markup: MAIN_MENU_KEYBOARD,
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
  // RECEIPT REJECTION
  // ==========================================

  const rejectionReasons = [
    { key: "fake", label: "🚫 رسید جعلی یا دست‌کاری‌شده" },
    { key: "test", label: "🧪 سفارش تستی یا غیرواقعی" },
    { key: "duplicate", label: "🔁 سفارش تکراری" },
    { key: "amount", label: "💰 مبلغ پرداختی اشتباه یا ناقص" },
    { key: "details", label: "📋 اطلاعات سفارش یا گیرنده نادرست" },
    { key: "other", label: "⚠️ سایر تخلفات یا مشکل در سفارش" },
  ];

  // درخواست تأیید نهایی سفارش
  bot.callbackQuery(/^review:approve:([a-f0-9-]{36})$/i, async (ctx) => {
    if (!ctx.from || String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID) {
      await ctx.answerCallbackQuery({
        text: "⛔ فقط مالک اجازه انجام این عملیات را دارد.",
        show_alert: true,
      });
      return;
    }

    const orderId = ctx.match[1];

    const keyboard = new InlineKeyboard();

    addOrderButton(keyboard, "reject", `review:reject:${orderId}`);
    addOrderButton(keyboard, "paymentApprove", `review:approve:${orderId}`);

    await ctx.answerCallbackQuery();

    await ctx.editMessageText("آیا از تأیید این سفارش اطمینان دارید؟", {
      reply_markup: keyboard,
    });
  });

  // بازگشت به مراحل رد سفارش
  bot.callbackQuery(/^review:confirm:reject:([a-f0-9-]{36})$/i, async (ctx) => {
    if (!ctx.from || String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID) {
      await ctx.answerCallbackQuery({
        text: "⛔ فقط مالک اجازه انجام این عملیات را دارد.",
        show_alert: true,
      });
      return;
    }

    const orderId = ctx.match[1];
    const keyboard = new InlineKeyboard();

    for (const reason of rejectionReasons) {
      keyboard
        .text(reason.label, `review:reason:${reason.key}:${orderId}`)
        .danger()
        .row();
    }

    await ctx.answerCallbackQuery();

    await ctx.editMessageText("لطفاً دلیل رد سفارش را انتخاب کنید:", {
      reply_markup: keyboard,
    });
  });

  // ثبت نهایی تأیید پرداخت سفارش
  bot.callbackQuery(
    /^review:confirm:approve:([a-f0-9-]{36})$/i,
    async (ctx) => {
      if (!ctx.from || String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID) {
        await ctx.answerCallbackQuery({
          text: "⛔ فقط مالک اجازه انجام این عملیات را دارد.",
          show_alert: true,
        });
        return;
      }

      const orderId = ctx.match[1];

      await ctx.answerCallbackQuery({
        text: "در حال ثبت تأیید پرداخت...",
      });

      try {
        const response = await env.API.fetch(
          `https://api.internal/internal/telegram-bot/orders/${orderId}/approve`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
            },
            body: JSON.stringify({
              ownerTelegramUserId: String(ctx.from.id),
            }),
          },
        );

        const result = (await response.json()) as {
          success: boolean;
          message?: string;
          data?: {
            orderNumber: string;
            customerTelegramUserId: string;
            orderStatus: string;
            paymentStatus: string;
          };
        };

        if (!response.ok || !result.success || !result.data) {
          await ctx.reply(
            `❌ تأیید پرداخت انجام نشد.\n\n${result.message ?? "خطای نامشخص"}`,
          );
          return;
        }

        let customerNotified = true;

        try {
          await ctx.api.sendRichMessage(
            result.data.customerTelegramUserId,
            buildRichMessage([
              richBlocks.heading("✅ پرداخت با موفقیت تأیید شد", 1),

              richBlocks.paragraph(
                "واریزی شما با موفقیت بررسی و تأیید شد. سفارش وارد مرحله آماده‌سازی شده است.",
              ),

              richBlocks.divider(),

              richBlocks.table([
                [
                  { text: "مشخصات", isHeader: true },
                  { text: "وضعیت", isHeader: true },
                ],
                [
                  { text: "شماره سفارش" },
                  {
                    text: {
                      type: "code",
                      text: result.data.orderNumber,
                    },
                  },
                ],
                [{ text: "پرداخت" }, { text: "✅ تأیید شده" }],
                [{ text: "سفارش" }, { text: "📦 در انتظار آماده‌سازی" }],
              ]),

              {
                type: "buttons",
                buttons: [
                  {
                    text: "📋 کپی شماره سفارش",
                    copy_text: {
                      text: result.data.orderNumber,
                    },
                  },
                ],
              },

              richBlocks.footer("ORIGINAL NET • همراه شما تا تکمیل سفارش"),
            ]),
          );
        } catch (notificationError) {
          customerNotified = false;

          console.error(
            "Customer payment approval notification failed:",
            notificationError,
          );
        }

        const keyboard = new InlineKeyboard();

        addOrderButton(
          keyboard,
          "preparing",
          `review:status:preparing:${orderId}`,
        );

        await ctx.editMessageText(
          [
            "✅ پرداخت سفارش با موفقیت تأیید شد.",
            "",
            `شماره سفارش: ${result.data.orderNumber}`,
            "وضعیت پرداخت: تأیید شده",
            "وضعیت سفارش: پرداخت‌شده",
            "",
            "مرحله بعدی سفارش را انتخاب کنید:",
          ].join("\n"),
          {
            reply_markup: keyboard,
          },
        );
      } catch (error) {
        console.error("Order payment approval failed:", error);

        await ctx.reply(
          "❌ هنگام تأیید پرداخت خطایی رخ داد. وضعیت سفارش را بررسی کنید.",
        );
      }
    },
  );

  // ==========================================
  // ORDER STATUS TRANSITIONS
  // ==========================================

  bot.callbackQuery(
    /^review:status:(preparing|processing|completed):([a-f0-9-]{36})$/i,
    async (ctx) => {
      if (!ctx.from || String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID) {
        await ctx.answerCallbackQuery({
          text: "⛔ فقط مالک اجازه انجام این عملیات را دارد.",
          show_alert: true,
        });
        return;
      }

      const nextStatus = ctx.match[1];
      const orderId = ctx.match[2];

      await ctx.answerCallbackQuery({
        text: "در حال ثبت وضعیت سفارش...",
      });

      try {
        const response = await env.API.fetch(
          `https://api.internal/internal/telegram-bot/orders/${orderId}/status`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
            },
            body: JSON.stringify({
              ownerTelegramUserId: String(ctx.from.id),
              status: nextStatus,
            }),
          },
        );

        const result = (await response.json()) as {
          success: boolean;
          message?: string;
          data?: {
            orderNumber: string;
            orderStatus: string;
          };
        };

        if (!response.ok || !result.success || !result.data) {
          await ctx.reply(
            `❌ تغییر وضعیت سفارش انجام نشد.\n\n${
              result.message ?? "خطای نامشخص"
            }`,
          );
          return;
        }

        const statusLabels: Record<string, string> = {
          preparing: "🛠️ در حال آماده‌سازی",
          processing: "⚙️ در حال انجام",
          completed: "✅ تکمیل‌شده",
        };

        const statusDetails: Record<string, string> = {
          preparing: "پرداخت تأیید شده و سفارش وارد مرحله آماده‌سازی شده است.",
          processing:
            "مرحله آماده‌سازی به پایان رسیده و اجرای سفارش آغاز شده است.",
          completed: "تمام مراحل سفارش با موفقیت انجام و سفارش تکمیل شده است.",
        };

        const nextButtons: Record<string, OrderButtonKey | null> = {
          preparing: "processing",
          processing: "completed",
          completed: null,
        };

        const nextButton = nextButtons[nextStatus];
        const keyboard = new InlineKeyboard();

        if (nextButton) {
          const nextCallbackStatus =
            nextButton === "processing" ? "processing" : "completed";

          addOrderButton(
            keyboard,
            nextButton,
            `review:status:${nextCallbackStatus}:${orderId}`,
          );
        }

        const managementMessage = [
          nextStatus === "completed"
            ? "🎉 <b>سفارش با موفقیت تکمیل شد</b>"
            : "✅ <b>وضعیت سفارش با موفقیت به‌روزرسانی شد</b>",
          "",
          "━━━━━━━━━━━━━━━━━━",
          "📋 <b>اطلاعات سفارش</b>",
          `🔖 شماره سفارش: <code>${escapeXml(result.data.orderNumber)}</code>`,
          `📦 وضعیت فعلی: <b>${statusLabels[nextStatus]}</b>`,
          "━━━━━━━━━━━━━━━━━━",
          "",
          statusDetails[nextStatus],
          "",
          "📨 اعلان تغییر وضعیت برای مشتری در صف ارسال قرار گرفت.",
          "",
          nextButton
            ? "👇 <b>مرحله بعدی سفارش را انتخاب کنید:</b>"
            : "🏁 <b>فرآیند این سفارش به پایان رسید.</b>",
          "",
          "<i>ORIGINAL NET • پنل مدیریت سفارش‌ها</i>",
        ].join("\n");

        await ctx.editMessageText(managementMessage, {
          parse_mode: "HTML",
          reply_markup: keyboard,
        });
      } catch (error) {
        console.error("Order status transition failed:", error);

        await ctx.reply(
          "❌ هنگام تغییر وضعیت سفارش خطایی رخ داد. وضعیت سفارش را بررسی کنید.",
        );
      }
    },
  );

  // نمایش دلایل رد سفارش
  bot.callbackQuery(/^review:reject:(.+)$/, async (ctx) => {
    if (!ctx.from || String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID) {
      await ctx.answerCallbackQuery({
        text: "⛔ فقط مالک اجازه انجام این عملیات را دارد.",
        show_alert: true,
      });
      return;
    }

    const orderId = ctx.match[1];

    const keyboard = new InlineKeyboard();

    for (const reason of rejectionReasons) {
      keyboard
        .text(reason.label, `review:reason:${reason.key}:${orderId}`)
        .row();
    }

    await ctx.answerCallbackQuery();

    await ctx.editMessageReplyMarkup({
      reply_markup: keyboard,
    });
  });

  // اجرای رد سفارش پس از انتخاب دلیل
  bot.callbackQuery(
    /^review:reason:([a-z]+):([a-f0-9-]{36})$/i,
    async (ctx) => {
      if (!ctx.from || String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID) {
        await ctx.answerCallbackQuery({
          text: "⛔ فقط مالک اجازه انجام این عملیات را دارد.",
          show_alert: true,
        });
        return;
      }

      const reasonKey = ctx.match[1];
      const orderId = ctx.match[2];

      const selectedReason = rejectionReasons.find(
        (reason) => reason.key === reasonKey,
      );

      if (!selectedReason) {
        await ctx.answerCallbackQuery({
          text: "دلیل انتخاب‌شده معتبر نیست.",
          show_alert: true,
        });
        return;
      }

      if (reasonKey === "other") {
        await ctx.answerCallbackQuery({
          text: "لطفاً توضیح تکمیلی را ارسال کنید.",
        });

        await ctx.reply(
          [
            "📝 توضیح تکمیلی برای رد سفارش",
            "",
            `شناسه سفارش: ${orderId}`,
            `شناسه پیام گروه: ${ctx.callbackQuery.message?.message_id ?? ""}`,
            "",
            "لطفاً با Reply به همین پیام، دلیل رد سفارش را بنویسید.",
            "حداکثر ۴۰۰ کاراکتر.",
          ].join("\n"),
          {
            reply_markup: {
              force_reply: true,
              selective: true,
            },
          },
        );

        return;
      }

      await ctx.answerCallbackQuery({
        text: "در حال ثبت رد سفارش...",
      });

      try {
        const response = await env.API.fetch(
          `https://api.internal/internal/telegram-bot/orders/${orderId}/reject`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
            },
            body: JSON.stringify({
              ownerTelegramUserId: String(ctx.from.id),
              reason: selectedReason.label,
            }),
          },
        );

        const result = (await response.json()) as {
          success: boolean;
          message?: string;
          data?: {
            orderNumber: string;
            customerTelegramUserId: string;
            reason: string;
          };
        };

        if (!response.ok || !result.success || !result.data) {
          await ctx.reply(
            `❌ رد سفارش انجام نشد.\n\n${result.message ?? "خطای نامشخص"}`,
          );
          return;
        }

        const { orderNumber, customerTelegramUserId, reason } = result.data;

        // حذف دکمه‌های قبلی از پیام گروه
        await ctx.editMessageReplyMarkup({
          reply_markup: new InlineKeyboard(),
        });

        // اطلاع‌رسانی به مشتری
        let customerNotified = true;

        try {
          await sendRichMessage(
            ctx,
            customerTelegramUserId,
            buildCustomerRejectionMessage(orderNumber, reason),
          );
        } catch (notificationError) {
          customerNotified = false;
          console.error(
            "Customer rejection notification failed:",
            notificationError,
          );
        }

        // اعلام نتیجه در گروه مدیریت
        await ctx.reply(
          [
            "❌ سفارش با موفقیت رد شد.",
            "",
            `شماره سفارش: ${orderNumber}`,
            `دلیل رد: ${reason}`,
            "",
            customerNotified
              ? "✅ پیام اطلاع‌رسانی برای مشتری ارسال شد."
              : "⚠️ ارسال پیام خصوصی به مشتری ناموفق بود.",
          ].join("\n"),
        );
      } catch (error) {
        console.error("Receipt rejection failed:", error);

        await ctx.reply(
          "❌ هنگام رد سفارش خطایی رخ داد. وضعیت سفارش را بررسی کنید.",
        );
      }
    },
  );

  // ==========================================
  // MAIN MENU BUTTONS
  // ==========================================

  bot.hears("پیگیری سفارش", async (ctx) => {
    await ctx.reply(
      "قابلیت پیگیری سفارش هنوز فعال نشده است.\n\nاین بخش پس از آماده‌سازی سامانه پیگیری سفارش در دسترس قرار می‌گیرد.",
    );
  });

  bot.hears("پشتیبانی", async (ctx) => {
    const keyboard = new InlineKeyboard().url(
      "💬 ارتباط با پشتیبانی",
      "https://t.me/mikealson_og",
    );

    await ctx.reply("برای ارتباط با پشتیبانی از دکمه زیر استفاده کنید:", {
      reply_markup: keyboard,
    });
  });

  bot.hears("راهنمای خرید", async (ctx) => {
    await ctx.reply(
      [
        "📖 راهنمای خرید از ORIGINAL NET",
        "",
        "۱. وارد فروشگاه شوید و محصول موردنظر را انتخاب کنید.",
        "۲. اطلاعات سفارش را تکمیل و سفارش را ثبت کنید.",
        "۳. روش پرداخت را انتخاب کنید.",
        "۴. مبلغ نمایش‌داده‌شده را پرداخت کنید.",
        "۵. رسید پرداخت را از طریق لینک دریافتی ارسال کنید.",
        "",
        "پس از بررسی پرداخت، وضعیت سفارش از طریق ربات اطلاع‌رسانی می‌شود.",
      ].join("\n"),
    );
  });

  bot.hears("کانال رسمی", async (ctx) => {
    const keyboard = new InlineKeyboard().url(
      "📢 ورود به کانال رسمی",
      "https://t.me/orgnetco",
    );

    await ctx.reply("برای دنبال کردن اطلاعیه‌ها و اخبار رسمی:", {
      reply_markup: keyboard,
    });
  });

  bot.hears("کانال اعتماد", async (ctx) => {
    const keyboard = new InlineKeyboard().url(
      "🛡️ ورود به کانال اعتماد",
      "https://t.me/+zDhfw-J3LyZhNmVk",
    );

    await ctx.reply("برای مشاهده اطلاعات و مطالب مربوط به اعتماد و اعتبار:", {
      reply_markup: keyboard,
    });
  });

  // ==========================================
  // CUSTOM REJECTION REASON
  // ==========================================

  bot.on("message:text", async (ctx, next) => {
    if (
      String(ctx.chat.id) !== env.RECEIPT_REVIEW_CHAT_ID ||
      String(ctx.from.id) !== env.BOT_OWNER_TELEGRAM_ID ||
      ctx.message.reply_to_message?.from?.is_bot !== true
    ) {
      await next();
      return;
    }

    const promptText = ctx.message.reply_to_message.text ?? "";

    const orderIdMatch = promptText.match(/شناسه سفارش: ([a-f0-9-]{36})/i);

    const reviewMessageIdMatch = promptText.match(/شناسه پیام گروه: (\d+)/i);

    if (!orderIdMatch || !reviewMessageIdMatch) {
      await next();
      return;
    }

    const orderId = orderIdMatch[1];
    const reviewMessageId = Number(reviewMessageIdMatch[1]);

    const customText = ctx.message.text.trim();

    if (!customText || customText.length > 400) {
      await ctx.reply("❌ توضیح باید بین ۱ تا ۴۰۰ کاراکتر باشد.");
      return;
    }

    await ctx.reply("⏳ در حال ثبت رد سفارش...");

    const reason = `⚠️ سایر تخلفات یا مشکل در سفارش\nتوضیحات مالک: ${customText}`;

    try {
      const response = await env.API.fetch(
        `https://api.internal/internal/telegram-bot/orders/${orderId}/reject`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env.TELEGRAM_BOT_API_SECRET}`,
          },
          body: JSON.stringify({
            ownerTelegramUserId: String(ctx.from.id),
            reason,
          }),
        },
      );

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: {
          orderNumber: string;
          customerTelegramUserId: string;
          reason: string;
        };
      };

      if (!response.ok || !result.success || !result.data) {
        await ctx.reply(
          `❌ رد سفارش انجام نشد.\n\n${result.message ?? "خطای نامشخص"}`,
        );
        return;
      }

      const { orderNumber, customerTelegramUserId } = result.data;

      try {
        await ctx.api.editMessageReplyMarkup(ctx.chat.id, reviewMessageId, {
          reply_markup: new InlineKeyboard(),
        });
      } catch (error) {
        console.error("Removing review buttons failed:", error);
      }

      let customerNotified = true;

      try {
        await sendRichMessage(
          ctx,
          customerTelegramUserId,
          buildCustomerRejectionMessage(orderNumber, result.data.reason),
        );
      } catch (error) {
        customerNotified = false;
        console.error("Customer rejection notification failed:", error);
      }

      await ctx.reply(
        [
          "❌ سفارش با موفقیت رد شد.",
          "",
          `شماره سفارش: ${orderNumber}`,
          `دلیل رد: ${reason}`,
          "",
          customerNotified
            ? "✅ پیام اطلاع‌رسانی برای مشتری ارسال شد."
            : "⚠️ ارسال پیام خصوصی به مشتری ناموفق بود.",
        ].join("\n"),
      );
    } catch (error) {
      console.error("Custom rejection failed:", error);
      await ctx.reply(
        "❌ هنگام رد سفارش خطایی رخ داد. وضعیت سفارش را بررسی کنید.",
      );
    }
  });

  // ==========================================
  // PHOTO RECEIPT
  // ==========================================

  bot.on("message:photo", async (ctx) => {
    const photos = ctx.message.photo;
    const photo = photos[photos.length - 1];

    if (!photo) {
      await replyBotError(
        ctx,
        "تصویر نامعتبر است",
        "تصویر ارسالی قابل شناسایی نیست. لطفاً دوباره آن را ارسال کنید.",
        "🖼️",
      );
      return;
    }

    if (
      typeof photo.file_size === "number" &&
      photo.file_size > MAX_RECEIPT_FILE_SIZE
    ) {
      await replyBotError(
        ctx,
        "حجم تصویر بیش از حد مجاز است",
        "لطفاً تصویر کوچک‌تری ارسال کنید. حداکثر حجم مجاز ۲۰ مگابایت است.",
        "📦",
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
      await replyBotError(
        ctx,
        "فرمت فایل مجاز نیست",
        "فقط فایل تصویری یا PDF برای رسید پرداخت پذیرفته می‌شود.",
        "📄",
      );
      return;
    }

    if (
      typeof document.file_size === "number" &&
      document.file_size > MAX_RECEIPT_FILE_SIZE
    ) {
      await replyBotError(
        ctx,
        "حجم فایل بیش از حد مجاز است",
        "لطفاً فایل کوچک‌تری ارسال کنید. حداکثر حجم مجاز ۲۰ مگابایت است.",
        "📦",
      );
      return;
    }

    await processReceiptUpload(ctx, env, "document", (chatId, caption) =>
      ctx.api.sendDocument(chatId, document.file_id, { caption }),
    );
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
