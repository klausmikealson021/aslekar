
import { InlineKeyboard } from "grammy";

export const keyboards = {
  support(): InlineKeyboard {
    return new InlineKeyboard().url(
      "ارتباط با پشتیبانی",
      "https://t.me/mikealson_og",
    );
  },
};
