import { Bot, webhookCallback } from "grammy";

interface Env {
  ADMIN_BOT_TOKEN: string;
  ADMIN_WEBHOOK_SECRET: string;
  ADMIN_API_SECRET: string;
  ADMIN_API: {
    fetch(request: Request): Promise<Response>;
  };
}

function createBot(env: Env) {
  const bot = new Bot(env.ADMIN_BOT_TOKEN);

  bot.command("start", async (ctx) => {
    await ctx.reply(
      "🔐 پنل مدیریت ORIGINAL NET\n\nسامانه در حال آماده‌سازی است.",
    );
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
