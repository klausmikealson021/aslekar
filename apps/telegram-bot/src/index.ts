import { Bot } from "grammy";

const token = process.env.BOT_TOKEN;

if (!token) {
  throw new Error("BOT_TOKEN environment variable is missing");
}

const bot = new Bot(token);

bot.command("start", async (ctx) => {
  await ctx.reply("به اکوسیستم ORIGINAL NET خوش آمدید!");
});

export { bot };
