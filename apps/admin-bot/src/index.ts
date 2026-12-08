import { Bot, webhookCallback, Keyboard, InlineKeyboard } from "grammy";
import type { InputRichBlock, InputRichMessage } from "grammy/types";

interface Env {
  ADMIN_BOT_TOKEN: string;
  ADMIN_WEBHOOK_SECRET: string;
  ADMIN_API_SECRET: string;
  ADMIN_API: {
    fetch(request: Request): Promise<Response>;
  };
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  telegramUserId: string;
  username: string | null;
  status: string;
  totalAmount: number | string;
  paidAmount: number | string;
  currencyCode: string;
  createdAt: string | number;
}

interface OrdersResponse {
  success: boolean;
  orders: AdminOrder[];
}

interface OrderDetailResponse {
  success: boolean;
  order: Record<string, unknown>;
  items: Record<string, unknown>[];
  payments: Record<string, unknown>[];
  statusHistory: Record<string, unknown>[];
}

const sections = {
  "📦 سفارش‌ها": {
    title: "مدیریت سفارش‌ها",
    items: ["📋 مشاهده سفارش‌ها", "🔎 جستجوی سفارش"],
  },
  "👥 کاربران": {
    title: "مدیریت کاربران",
    items: ["📋 فهرست کاربران", "🔎 جستجوی کاربر"],
  },
  "🎁 محصولات": {
    title: "مدیریت محصولات",
    items: ["📋 فهرست محصولات", "⚙️ تنظیمات محصولات"],
  },
  "⚙️ سیستم": {
    title: "مدیریت سیستم",
    items: ["📊 وضعیت سیستم", "⚙️ تنظیمات سیستم"],
  },
  "🛡 مدیران": {
    title: "مدیریت مدیران",
    items: ["📋 فهرست مدیران", "➕ افزودن مدیر"],
  },
  "📈 گزارش‌ها": {
    title: "گزارش‌ها",
    items: ["📦 گزارش سفارش‌ها", "💰 گزارش مالی"],
  },
};

const mainKeyboard = new Keyboard()
  .text("📦 سفارش‌ها")
  .text("👥 کاربران")
  .row()
  .text("🎁 محصولات")
  .text("⚙️ سیستم")
  .row()
  .text("🛡 مدیران")
  .text("📈 گزارش‌ها")
  .resized();

const statusLabels: Record<string, string> = {
  pending_payment: "🟡 در انتظار پرداخت",
  paid: "🔵 پرداخت شده",
  preparing: "🟣 در حال آماده‌سازی",
  processing: "🔵 در حال پردازش",
  completed: "🟢 تکمیل شده",
  cancelled: "🔴 لغو شده",
  expired: "⚫ منقضی شده",
  failed: "🔴 ناموفق",
  partially_refunded: "🟠 بازپرداخت جزئی",
  refunded: "⚫ بازپرداخت شده",
};

const productTypeLabels: Record<string, string> = {
  premium: "تلگرام پرمیوم",
  telegram_stars: "تلگرام استارز",
  ordinary_gift: "هدیه تلگرام",
};

function createSubmenu(section: keyof typeof sections) {
  const submenu = new InlineKeyboard();
  const sectionIndex = Object.keys(sections).indexOf(section);

  for (const [itemIndex, item] of sections[section].items.entries()) {
    submenu.text(item, `admin:action:${sectionIndex}:${itemIndex}`).row();
  }

  submenu.text("↩️ بازگشت به منوی اصلی", "admin:home");

  return submenu;
}

async function createSignature(
  secret: string,
  timestamp: string,
  telegramUserId: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${timestamp}.${telegramUserId}`),
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function callAdminApi(
  env: Env,
  telegramUserId: string,
  path: string,
  method: "GET" | "POST" = "GET",
): Promise<Response> {
  const timestamp = String(Math.floor(Date.now() / 1000));

  const signature = await createSignature(
    env.ADMIN_API_SECRET,
    timestamp,
    telegramUserId,
  );

  return env.ADMIN_API.fetch(
    new Request(`https://api.internal/internal/admin${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${env.ADMIN_API_SECRET}`,
        "X-Admin-Telegram-User-Id": telegramUserId,
        "X-Admin-Timestamp": timestamp,
        "X-Admin-Signature": signature,
      },
    }),
  );
}

function formatAmount(value: unknown, currencyCode: unknown): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 3,
  }).format(amount);

  return currencyCode === "GRAM" ? `${formatted} GRAM` : `${formatted} تومان`;
}

function formatDate(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const date = new Date(value as string | number);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(date);
}

function safeText(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return String(value);
}

function getStatusLabel(status: unknown): string {
  const value = safeText(status);
  return statusLabels[value] ?? value;
}

function getProductTypeLabel(type: unknown): string {
  const value = safeText(type);
  return productTypeLabels[value] ?? value;
}

function buildOrdersMessage(orders: AdminOrder[]): InputRichMessage {
  const recentOrders = orders.slice(0, 10);

  const blocks: InputRichBlock[] = [
    {
      type: "heading",
      text: "📦 مدیریت سفارش‌ها",
      size: 1,
    },
    {
      type: "paragraph",
      text: [
        {
          type: "bold",
          text: `آخرین ${recentOrders.length} سفارش ثبت‌شده در شبکه اصلی`,
        },
      ],
    },
    {
      type: "divider",
    },
  ];

  if (recentOrders.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "📭 هنوز هیچ سفارشی ثبت نشده است.",
    });

    blocks.push({
      type: "pullquote",
      text: "ORIGINAL NET | پنل مدیریت سفارش‌ها",
    });

    return {
      blocks,
      is_rtl: true,
    };
  }

  for (const [index, order] of recentOrders.entries()) {
    blocks.push({
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [
          {
            text: "شماره سفارش",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "یوزرنیم سفارش‌دهنده",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "وضعیت سفارش",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "مبلغ سفارش",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "تاریخ و ساعت",
            is_header: true,
            align: "center",
            valign: "middle",
          },
        ],
        [
          {
            text: [
              {
                type: "code",
                text: safeText(order.orderNumber),
              },
              {
                type: "button",
                button: {
                  text: "📋",
                  copy_text: {
                    text: order.orderNumber,
                  },
                },
              },
            ],
            align: "center",
            valign: "middle",
          },
          {
            text: order.username ? `@${order.username}` : "بدون یوزرنیم",
            align: "center",
            valign: "middle",
          },
          {
            text: getStatusLabel(order.status),
            align: "center",
            valign: "middle",
          },
          {
            text: formatAmount(order.totalAmount, order.currencyCode),
            align: "center",
            valign: "middle",
          },
          {
            text: formatDate(order.createdAt),
            align: "center",
            valign: "middle",
          },
        ],
      ],
    });

    blocks.push({
      type: "buttons",
      align: "center",
      buttons: [
        {
          text: "🔍 مشاهده جزئیات سفارش",
          style: "primary",
          callback_data: `admin:order:${order.id}`,
        },
      ],
    });

    if (index < recentOrders.length - 1) {
      blocks.push({
        type: "divider",
      });
    }
  }

  blocks.push({
    type: "divider",
  });

  blocks.push({
    type: "pullquote",
    text: "ORIGINAL NET | پنل مدیریت سفارش‌ها",
  });

  return {
    blocks,
    is_rtl: true,
  };
}

function buildOrderDetailMessage(data: OrderDetailResponse): InputRichMessage {
  const order = data.order;
  const currency = order.currencyCode;

  const blocks: InputRichBlock[] = [
    {
      type: "heading",
      text: "🧾 جزئیات کامل سفارش",
      size: 1,
    },
    {
      type: "paragraph",
      text:
        `شماره سفارش: ${safeText(order.orderNumber)}\n` +
        `وضعیت: ${getStatusLabel(order.status)}\n` +
        `شناسه تلگرام مشتری: ${safeText(order.telegramUserId)}`,
    },
    {
      type: "divider",
    },
    {
      type: "heading",
      text: "💰 اطلاعات مالی",
      size: 2,
    },
    {
      type: "paragraph",
      text:
        `مبلغ اولیه: ${formatAmount(order.subtotal, currency)}\n` +
        `تخفیف: ${formatAmount(order.discountAmount, currency)}\n` +
        `مبلغ نهایی: ${formatAmount(order.totalAmount, currency)}\n` +
        `پرداخت‌شده: ${formatAmount(order.paidAmount, currency)}\n` +
        `بازپرداخت‌شده: ${formatAmount(order.refundedAmount, currency)}`,
    },
    {
      type: "divider",
    },
    {
      type: "heading",
      text: `🛍 اقلام سفارش (${data.items.length})`,
      size: 2,
    },
  ];

  if (data.items.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "هیچ قلمی برای این سفارش ثبت نشده است.",
    });
  } else {
    blocks.push({
      type: "table",
      is_bordered: true,
      is_striped: true,
      cells: [
        [
          {
            text: "محصول",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "نوع",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "تعداد",
            is_header: true,
            align: "center",
            valign: "middle",
          },
          {
            text: "مبلغ",
            is_header: true,
            align: "center",
            valign: "middle",
          },
        ],
        ...data.items.map((item) => [
          {
            text: safeText(item.productTitle),
            align: "center" as const,
            valign: "middle" as const,
          },
          {
            text: getProductTypeLabel(item.productType),
            align: "center" as const,
            valign: "middle" as const,
          },
          {
            text: safeText(item.quantity),
            align: "center" as const,
            valign: "middle" as const,
          },
          {
            text: formatAmount(item.totalPrice, item.currencyCode),
            align: "center" as const,
            valign: "middle" as const,
          },
        ]),
      ],
    });
  }

  blocks.push({
    type: "divider",
  });

  blocks.push({
    type: "heading",
    text: `💳 پرداخت‌ها (${data.payments.length})`,
    size: 2,
  });

  if (data.payments.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "پرداختی برای این سفارش ثبت نشده است.",
    });
  } else {
    for (const payment of data.payments) {
      blocks.push({
        type: "paragraph",
        text:
          `روش پرداخت: ${safeText(payment.paymentMethod)}\n` +
          `وضعیت: ${safeText(payment.status)}\n` +
          `مبلغ: ${formatAmount(payment.amount, payment.currencyCode)}\n` +
          `شناسه پرداخت: ${safeText(payment.externalReference)}\n` +
          `زمان ثبت: ${formatDate(payment.createdAt)}\n` +
          `زمان پرداخت: ${formatDate(payment.paidAt)}`,
      });

      blocks.push({
        type: "divider",
      });
    }
  }

  blocks.push({
    type: "heading",
    text: `📜 تاریخچه وضعیت (${data.statusHistory.length})`,
    size: 2,
  });

  if (data.statusHistory.length === 0) {
    blocks.push({
      type: "paragraph",
      text: "تاریخچه‌ای برای این سفارش ثبت نشده است.",
    });
  } else {
    for (const history of data.statusHistory) {
      blocks.push({
        type: "paragraph",
        text:
          `${getStatusLabel(history.previousStatus)} ← ` +
          `${getStatusLabel(history.newStatus)}\n` +
          `توضیحات: ${safeText(history.description)}\n` +
          `تغییردهنده: ${safeText(history.changedBy)}\n` +
          `زمان: ${formatDate(history.createdAt)}`,
      });

      blocks.push({
        type: "divider",
      });
    }
  }

  blocks.push({
    type: "heading",
    text: "📝 یادداشت‌ها",
    size: 2,
  });

  blocks.push({
    type: "paragraph",
    text:
      `یادداشت مشتری: ${safeText(order.customerNote)}\n` +
      `یادداشت مدیر: ${safeText(order.adminNote)}`,
  });

  blocks.push({
    type: "divider",
  });

  blocks.push({
    type: "heading",
    text: "🕒 زمان‌بندی سفارش",
    size: 2,
  });

  blocks.push({
    type: "paragraph",
    text:
      `تاریخ ثبت: ${formatDate(order.createdAt)}\n` +
      `آخرین بروزرسانی: ${formatDate(order.updatedAt)}\n` +
      `تاریخ انقضا: ${formatDate(order.expiresAt)}\n` +
      `تاریخ تکمیل: ${formatDate(order.completedAt)}\n` +
      `تاریخ لغو: ${formatDate(order.cancelledAt)}`,
  });

  blocks.push({
    type: "divider",
  });

  blocks.push({
    type: "footer",
    text: "ORIGINAL NET | جزئیات سفارش",
  });

  return {
    blocks,
    is_rtl: true,
  };
}

function createBot(env: Env) {
  const bot = new Bot(env.ADMIN_BOT_TOKEN);

  bot.command("start", async (ctx) => {
    if (!ctx.from) {
      await ctx.reply("امکان شناسایی حساب تلگرام وجود ندارد.");
      return;
    }

    const telegramUserId = String(ctx.from.id);

    try {
      const response = await callAdminApi(
        env,
        telegramUserId,
        "/auth/check",
        "POST",
      );

      const result = (await response.json()) as {
        success: boolean;
        accountType?: string;
      };

      if (!response.ok || !result.success) {
        await ctx.reply("⛔ دسترسی شما به پنل مدیریت مجاز نیست.");
        return;
      }

      await ctx.reply(
        "🔐 پنل مدیریت ORIGINAL NET\n\n" +
          "✅ احراز هویت با موفقیت انجام شد.\n" +
          `👤 سطح حساب: ${safeText(result.accountType)}\n\n` +
          "برای ورود به هر بخش، از منوی پایین استفاده کنید.",
        {
          reply_markup: mainKeyboard,
        },
      );
    } catch (error) {
      console.error("Admin authentication failed:", error);

      await ctx.reply(
        "⚠️ ارتباط با سامانه مدیریت برقرار نشد. لطفاً بعداً تلاش کنید.",
      );
    }
  });

  bot.hears(Object.keys(sections), async (ctx) => {
    if (!ctx.message || !("text" in ctx.message)) {
      return;
    }

    const section = ctx.message.text as keyof typeof sections;
    const selected = sections[section];

    await ctx.reply(
      `🔹 ${selected.title}\n\nیکی از گزینه‌های زیر را انتخاب کنید:`,
      {
        reply_markup: createSubmenu(section),
      },
    );
  });

  bot.callbackQuery("admin:action:0:0", async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) {
      return;
    }

    try {
      const response = await callAdminApi(
        env,
        String(ctx.from.id),
        "/orders?limit=10",
      );

      if (!response.ok) {
        await ctx.reply("⚠️ دریافت سفارش‌ها با خطا مواجه شد.");
        return;
      }

      const result = (await response.json()) as OrdersResponse;

      if (!result.success || !Array.isArray(result.orders)) {
        await ctx.reply("⚠️ پاسخ دریافتی از سامانه معتبر نیست.");
        return;
      }

      await ctx.replyWithRichMessage(buildOrdersMessage(result.orders));
    } catch (error) {
      console.error("Fetching recent orders failed:", error);

      await ctx.reply(
        "⚠️ دریافت سفارش‌ها امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.",
      );
    }
  });

  bot.callbackQuery(/^admin:order:(.+)$/, async (ctx) => {
    await ctx.answerCallbackQuery();

    if (!ctx.from) {
      return;
    }

    const orderId = ctx.match[1];

    if (!orderId) {
      await ctx.reply("⚠️ شناسه سفارش معتبر نیست.");
      return;
    }

    try {
      const response = await callAdminApi(
        env,
        String(ctx.from.id),
        `/orders/${encodeURIComponent(orderId)}`,
      );

      if (!response.ok) {
        await ctx.reply("⚠️ اطلاعات این سفارش دریافت نشد.");
        return;
      }

      const result = (await response.json()) as OrderDetailResponse;

      if (
        !result.success ||
        !result.order ||
        !Array.isArray(result.items) ||
        !Array.isArray(result.payments) ||
        !Array.isArray(result.statusHistory)
      ) {
        await ctx.reply("⚠️ اطلاعات دریافتی سفارش معتبر نیست.");
        return;
      }

      await ctx.replyWithRichMessage(buildOrderDetailMessage(result));
    } catch (error) {
      console.error("Fetching order details failed:", error);

      await ctx.reply("⚠️ دریافت جزئیات سفارش با خطا مواجه شد.");
    }
  });

  bot.callbackQuery("admin:home", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.editMessageText(
      "🔐 منوی اصلی پنل مدیریت\n\nبرای انتخاب بخش، از منوی پایین استفاده کنید.",
      {
        reply_markup: {
          inline_keyboard: [],
        },
      },
    );
  });

  bot.callbackQuery(/^admin:action:/, async (ctx) => {
    await ctx.answerCallbackQuery("این قابلیت در مراحل بعدی فعال خواهد شد.");
  });

  bot.catch((error) => {
    console.error("Admin bot update failed:", error.message);
  });

  return bot;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "GET") {
      return new Response("ORIGINAL NET Admin Bot is running.");
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
      });
    }

    if (
      !env.ADMIN_BOT_TOKEN ||
      !env.ADMIN_WEBHOOK_SECRET ||
      !env.ADMIN_API_SECRET ||
      !env.ADMIN_API
    ) {
      return new Response("Bot configuration is incomplete.", {
        status: 500,
      });
    }

    const receivedSecret = request.headers.get(
      "X-Telegram-Bot-Api-Secret-Token",
    );

    if (receivedSecret !== env.ADMIN_WEBHOOK_SECRET) {
      return new Response("Unauthorized", {
        status: 401,
      });
    }

    const bot = createBot(env);
    const handleUpdate = webhookCallback(bot, "cloudflare-mod");

    return handleUpdate(request);
  },
};
