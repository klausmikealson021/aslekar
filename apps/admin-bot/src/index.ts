import { Bot, webhookCallback, Keyboard, InlineKeyboard } from "grammy";

interface Env {
  ADMIN_BOT_TOKEN: string;
  ADMIN_WEBHOOK_SECRET: string;
  ADMIN_API_SECRET: string;
  ADMIN_API: {
    fetch(request: Request): Promise<Response>;
  };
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

function createSubmenu(section: keyof typeof sections) {
  const submenu = new InlineKeyboard();

  for (const item of sections[section].items) {
    submenu.text(item, `admin:action:${section}:${item}`).row();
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

function createBot(env: Env) {
  const bot = new Bot(env.ADMIN_BOT_TOKEN);

  bot.command("start", async (ctx) => {
    if (!ctx.from) {
      await ctx.reply("امکان شناسایی حساب تلگرام وجود ندارد.");
      return;
    }

    const telegramUserId = String(ctx.from.id);
    const timestamp = String(Math.floor(Date.now() / 1000));

    try {
      const signature = await createSignature(
        env.ADMIN_API_SECRET,
        timestamp,
        telegramUserId,
      );

      const response = await env.ADMIN_API.fetch(
        new Request("https://api.internal/internal/admin/auth/check", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.ADMIN_API_SECRET}`,
            "X-Admin-Telegram-User-Id": telegramUserId,
            "X-Admin-Timestamp": timestamp,
            "X-Admin-Signature": signature,
          },
        }),
      );

      const responseText = await response.text();

      console.log("Admin API response status:", response.status);
      console.log("Admin API response body:", responseText);

      let result: {
        success: boolean;
        accountType?: string;
        permissions?: string[];
      };

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error("Admin API returned invalid JSON");
      }

      if (!response.ok || !result.success) {
        await ctx.reply("⛔ دسترسی شما به پنل مدیریت مجاز نیست.");
        return;
      }

      await ctx.reply(
        "🔐 پنل مدیریت ORIGINAL NET\n\n" +
          "✅ احراز هویت با موفقیت انجام شد.\n" +
          `👤 سطح حساب: ${result.accountType}\n\n` +
          "برای ورود به هر بخش، از منوی پایین استفاده کنید.",
        { reply_markup: mainKeyboard },
      );
    } catch (error) {
      console.error("Admin authentication failed:", error);

      await ctx.reply(
        "⚠️ ارتباط با سامانه مدیریت برقرار نشد. لطفاً بعداً تلاش کنید.",
      );
    }
  });

  bot.hears(Object.keys(sections), async (ctx) => {
    if (!ctx.message || !("text" in ctx.message)) return;

    const section = ctx.message.text as keyof typeof sections;
    const selected = sections[section];

    await ctx.reply(
      `🔹 ${selected.title}\n\nیکی از گزینه‌های زیر را انتخاب کنید:`,
      { reply_markup: createSubmenu(section) },
    );
  });

  bot.callbackQuery("admin:home", async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.editMessageText(
      "🔐 منوی اصلی پنل مدیریت\n\nبرای انتخاب بخش، از منوی پایین استفاده کنید.",
      { reply_markup: { inline_keyboard: [] } },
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
      return new Response("Method Not Allowed", { status: 405 });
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
      return new Response("Unauthorized", { status: 401 });
    }

    const bot = createBot(env);
    const handleUpdate = webhookCallback(bot, "cloudflare-mod");

    return handleUpdate(request);
  },
};
