
import { Bot, webhookCallback } from "grammy";

interface Env {
  BOT_TOKEN: string;
  WEBHOOK_SECRET: string;
}

function createBot(token: string) {
  const bot = new Bot(token);

  bot.command("start", async (ctx) => {
    await ctx.reply("به اکوسیستم ORIGINAL NET خوش آمدید!");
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
