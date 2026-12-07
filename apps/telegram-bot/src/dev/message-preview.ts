import { InlineKeyboard, type Bot } from "grammy";

import { richBlocks } from "../core/messaging/blocks.js";
import { buildRichMessage } from "../core/messaging/rich-message.js";

function isOwner(telegramId: number | undefined, ownerId: string): boolean {
  return telegramId !== undefined && String(telegramId) === ownerId;
}

function previewKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text("نمایش دکمه آزمایشی", "on_preview:noop")
    .row()
    .url("ارتباط با پشتیبانی", "https://t.me/mikealson_og");
}

export function registerMessagePreviewCommands(
  bot: Bot,
  ownerTelegramId: string,
): void {
  const commands = [
    "on_preview",
    "on_preview_welcome",
    "on_preview_payment",
    "on_preview_order",
    "on_preview_error",
    "on_preview_guide",
  ];

  bot.command(commands, async (ctx) => {
    if (!isOwner(ctx.from?.id, ownerTelegramId)) {
      return;
    }

    if (ctx.chat.type !== "private") {
      await ctx.reply("این دستور فقط در گفتگوی خصوصی قابل اجراست.");
      return;
    }

    const command = ctx.message?.text?.split(/\s+/)[0]?.split("@")[0];

    if (command === "/on_preview") {
      await ctx.reply(
        [
          "🛡️ ابزار آزمایش پیام‌های ORIGINAL NET",
          "",
          "/on_preview_welcome",
          "/on_preview_payment",
          "/on_preview_order",
          "/on_preview_error",
          "/on_preview_guide",
        ].join("\n"),
      );
      return;
    }

    const previews = {
      "/on_preview_welcome": [
        richBlocks.heading("به ORIGINAL NET خوش آمدید", 1),
        richBlocks.paragraph(
          "به اکوسیستم ORIGINAL NET خوش آمدید. خدمات و امکانات موردنیاز شما در این مجموعه فراهم شده است.",
        ),
        richBlocks.divider(),
        richBlocks.paragraph("برای شروع، از منوی ربات استفاده کنید."),
        richBlocks.footer("ORIGINAL NET"),
      ],

      "/on_preview_payment": [
        richBlocks.heading("اطلاعات پرداخت", 1),
        richBlocks.paragraph(
          "برای تکمیل سفارش، مبلغ مشخص‌شده را مطابق اطلاعات زیر پرداخت کنید.",
        ),
        richBlocks.divider(),
        richBlocks.table([
          [
            { text: "شرح", isHeader: true },
            { text: "مقدار", isHeader: true },
          ],
          [{ text: "مبلغ پرداختی" }, { text: "نمونه آزمایشی" }],
          [{ text: "وضعیت" }, { text: "در انتظار پرداخت" }],
        ]),
        richBlocks.paragraph(
          "پس از پرداخت، رسید خود را برای بررسی ارسال کنید.",
        ),
        richBlocks.footer("ORIGINAL NET · PAYMENT"),
      ],

      "/on_preview_order": [
        richBlocks.heading("وضعیت سفارش", 1),
        richBlocks.paragraph("سفارش شما با موفقیت ثبت شده است."),
        richBlocks.divider(),
        richBlocks.table([
          [
            { text: "مشخصات", isHeader: true },
            { text: "مقدار", isHeader: true },
          ],
          [{ text: "شماره سفارش" }, { text: "نمونه آزمایشی" }],
          [{ text: "وضعیت" }, { text: "در حال بررسی" }],
        ]),
        richBlocks.footer("ORIGINAL NET · ORDER"),
      ],

      "/on_preview_error": [
        richBlocks.heading("عملیات متوقف شد", 1),
        richBlocks.paragraph(
          "در حال حاضر امکان تکمیل درخواست وجود ندارد. اطلاعات شما حفظ شده است.",
        ),
        richBlocks.divider(),
        richBlocks.paragraph(
          "لطفاً کمی بعد دوباره تلاش کنید یا با پشتیبانی ارتباط بگیرید.",
        ),
        richBlocks.footer("ORIGINAL NET · SYSTEM"),
      ],

      "/on_preview_guide": [
        richBlocks.heading("راهنمای انجام درخواست", 1),
        richBlocks.paragraph(
          "برای تکمیل درخواست، مراحل زیر را به‌ترتیب انجام دهید.",
        ),
        richBlocks.list([
          {
            label: "مرحله اول",
            blocks: [richBlocks.paragraph("اطلاعات سفارش را بررسی کنید.")],
          },
          {
            label: "مرحله دوم",
            blocks: [richBlocks.paragraph("مراحل پرداخت را انجام دهید.")],
          },
          {
            label: "مرحله سوم",
            blocks: [richBlocks.paragraph("رسید پرداخت را ارسال کنید.")],
          },
        ]),
        richBlocks.footer("ORIGINAL NET · GUIDE"),
      ],
    };

    const blocks = previews[command as keyof typeof previews];

    if (!blocks) {
      return;
    }

    await ctx.api.sendRichMessage(ctx.chat.id, buildRichMessage(blocks), {
      reply_markup: previewKeyboard(),
    });
  });

  bot.callbackQuery("on_preview:noop", async (ctx) => {
    if (!isOwner(ctx.from?.id, ownerTelegramId)) {
      await ctx.answerCallbackQuery({
        text: "اجازه دسترسی ندارید.",
        show_alert: true,
      });
      return;
    }

    await ctx.answerCallbackQuery({
      text: "این دکمه صرفاً برای آزمایش نمایش داده شده است.",
    });
  });
}
