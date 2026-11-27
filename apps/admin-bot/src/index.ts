import { Bot } from "grammy";

const token = process.env.ADMIN_BOT_TOKEN;

if (!token) {
  throw new Error("ADMIN_BOT_TOKEN environment variable is missing");
}

const bot = new Bot(token);

bot.command("start", async (ctx) => {
  await ctx.reply("پنل مدیریت ORIGINAL NET");
});

export { bot };
