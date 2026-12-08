import { Bot, webhookCallback } from "grammy";

interface Env {
  ADMIN_BOT_TOKEN: string;
  ADMIN_WEBHOOK_SECRET: string;
  ADMIN_API_SECRET: string;
  ADMIN_API: {
    fetch(request: Request): Promise<Response>;
  };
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

      const result = (await response.json()) as {
        success: boolean;
        accountType?: string;
        permissions?: string[];
      };

      if (!response.ok || !result.success) {
        await ctx.reply("⛔ دسترسی شما به پنل مدیریت مجاز نیست.");
        return;
      }

      await ctx.reply(
        "🔐 پنل مدیریت ORIGINAL NET\n\n" +
          "✅ احراز هویت با موفقیت انجام شد.\n" +
          `👤 سطح حساب: ${result.accountType}\n\n` +
          "پنل مدیریتی در حال آماده‌سازی است.",
      );
    } catch (error) {
      console.error("Admin authentication failed:", error);

      await ctx.reply(
        "⚠️ ارتباط با سامانه مدیریت برقرار نشد. لطفاً بعداً تلاش کنید.",
      );
    }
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
