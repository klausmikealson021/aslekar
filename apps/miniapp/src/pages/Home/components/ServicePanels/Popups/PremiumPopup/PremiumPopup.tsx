import PremiumInvoice from "../../../../../../components/Invoices/products/Premium/PremiumInvoice";

import {
  createOrder,
  createReceiptLink,
} from "../../../../../../telegram/orders";

import { useEffect, useRef, useState } from "react";
import "./PremiumPopup.css";

interface PremiumPopupProps {
  sessionId: string | null;
  onClose: () => void;
}

type Currency = "usdt" | "ton" | "stars";

type InvoiceCurrency = "TMN" | "USDT" | "GRAM" | "XTR";

interface InvoicePrices {
  TMN: number | null;
  USDT: number | null;
  GRAM: number | null;
  XTR: number | null;
}

interface PremiumPrice {
  id: string;
  durationMonths: number;
  currencyCode: "USDT";
  purchasePrice: number;
  profitAmount: number;
  sellPrice: number;
}

interface PremiumPricingResponse {
  success: boolean;
  currency: "USDT";
  prices: PremiumPrice[];
}

interface ExchangeRate {
  value: number;
  fetchedAt: string;
  expiresAt: string | null;
}

interface ExchangeRatesResponse {
  success: boolean;
  complete: boolean;
  rates: {
    usdtTmn: {
      sell: ExchangeRate;
    };
    gramUsdt: {
      sell: ExchangeRate;
    };
  };
}

interface StarsConversionResponse {
  success: boolean;
  conversion: number;
}

const API_BASE_URL =
  "https://original-net-api-production.mute-king-746a.workers.dev";

async function fetchPremiumPrices(): Promise<PremiumPrice[]> {
  const response = await fetch(`${API_BASE_URL}/api/pricing/premium`);

  const result = (await response.json()) as PremiumPricingResponse;

  if (!response.ok || !result.success) {
    throw new Error("دریافت قیمت‌های پریمیوم ناموفق بود");
  }

  return result.prices;
}

async function fetchExchangeRates(): Promise<ExchangeRatesResponse["rates"]> {
  const response = await fetch(`${API_BASE_URL}/api/pricing/exchange-rates`);

  const result = (await response.json()) as ExchangeRatesResponse;

  if (
    !response.ok ||
    !result.success ||
    !result.complete ||
    !result.rates?.usdtTmn?.sell ||
    !result.rates?.gramUsdt?.sell ||
    !Number.isFinite(result.rates.usdtTmn.sell.value) ||
    !Number.isFinite(result.rates.gramUsdt.sell.value) ||
    result.rates.usdtTmn.sell.value <= 0 ||
    result.rates.gramUsdt.sell.value <= 0
  ) {
    throw new Error("دریافت نرخ ارز ناموفق بود");
  }

  return result.rates;
}

async function fetchStarsConversion(
  amountUsdt: number,
  signal: AbortSignal,
): Promise<number> {
  const response = await fetch(
    `${API_BASE_URL}/api/pricing/stars/convert-usdt?amount=${encodeURIComponent(
      String(amountUsdt),
    )}`,
    { signal },
  );

  const result = (await response.json()) as StarsConversionResponse;

  if (
    !response.ok ||
    !result.success ||
    !Number.isFinite(result.conversion) ||
    result.conversion <= 0
  ) {
    throw new Error("تبدیل قیمت پریمیوم به Stars ناموفق بود");
  }

  return result.conversion;
}

function getUsernameError(value: string): string | null {
  const username = value.startsWith("@") ? value.slice(1) : value;

  if (!username) {
    return "نام کاربری را وارد کنید.";
  }

  if (username.length < 5) {
    return "نام کاربری باید حداقل ۵ کاراکتر داشته باشد.";
  }

  if (username.length > 32) {
    return "نام کاربری نمی‌تواند بیشتر از ۳۲ کاراکتر باشد.";
  }

  if (!/^[a-zA-Z]/.test(username)) {
    return "نام کاربری باید با یک حرف انگلیسی شروع شود.";
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return "فقط حروف انگلیسی، اعداد و آندرلاین (_) مجاز هستند.";
  }

  return null;
}

const plans = [
  {
    id: "3",
    duration: "اشتراک 3 ماهه",
    name: "PRO",
    theme: "pro",
    days: "۹۰ روز",
    tagline: "دروازه‌ای به دنیای فراتر از محدودیت‌ها.",
    rune: "M12 1 L15 8 L22 12 L15 16 L12 24 L9 16 L2 12 L9 8 Z",
  },
  {
    id: "6",
    duration: "اشتراک 6 ماهه",
    name: "PRO MAX",
    theme: "pro-max",
    days: "۱۸۰ روز",
    tagline: "قدرت بیشتر؛ حضوری فراموش‌نشدنی.",
    rune: "M12 1 L16 7 L23 5 L19 12 L23 19 L15 17 L12 25 L9 17 L1 19 L5 12 L1 5 L8 7 Z",
  },
  {
    id: "12",
    duration: "اشتراک 12 ماهه",
    name: "ULTRA MAX",
    theme: "ultra",
    days: "۳۶۵ روز",
    tagline: "یک سال در قلمرو امکانات بی‌مرز.",
    rune: "M12 1 L15 7 L22 3 L19 11 L25 14 L17 17 L19 25 L12 20 L5 25 L7 17 L0 14 L6 11 L3 3 L9 7 Z",
  },
];

const features = [
  {
    title: "افزایش سقف کانال‌ها",
    icon: "channels",
    description:
      "امکان عضویت و مدیریت تعداد بیشتری کانال و گروه نسبت به حساب رایگان.",
  },
  {
    title: "افزایش سقف گروه‌ها",
    icon: "groups",
    description: "ظرفیت بیشتر برای حضور در گروه‌های تلگرامی.",
  },
  {
    title: "پین کردن گفتگوهای بیشتر",
    icon: "pin",
    description: "گفتگوهای مهم بیشتری را در بالای فهرست چت‌ها نگه دار.",
  },
  {
    title: "پوشه‌های گفتگوی بیشتر",
    icon: "folder",
    description: "تعداد بیشتری پوشه برای دسته‌بندی گفتگوها ایجاد کن.",
  },
  {
    title: "چت‌های بیشتر در پوشه",
    icon: "chat",
    description: "در هر پوشه تعداد بیشتری گفتگو قرار بده.",
  },
  {
    title: "لینک‌های عمومی بیشتر",
    icon: "link",
    description:
      "امکان استفاده از تعداد بیشتری لینک عمومی برای کانال‌ها و گروه‌ها.",
  },
  {
    title: "بیوگرافی طولانی‌تر",
    icon: "text",
    description: "فضای بیشتری برای معرفی خودت در پروفایل داشته باش.",
  },
  {
    title: "ذخیره GIF بیشتر",
    icon: "gif",
    description: "تعداد بیشتری GIF را در مجموعه موردعلاقه‌ها نگه دار.",
  },
  {
    title: "استیکرهای موردعلاقه بیشتر",
    icon: "sticker",
    description: "محدودیت ذخیره استیکرهای موردعلاقه افزایش پیدا می‌کند.",
  },
  {
    title: "زیرنویس طولانی‌تر",
    icon: "caption",
    description: "فضای بیشتری برای توضیحات رسانه‌ها در اختیار داشته باش.",
  },

  {
    title: "آپلود فایل ۴ گیگابایتی",
    icon: "upload",
    description: "فایل‌هایی تا حجم ۴ گیگابایت را آپلود کن.",
  },
  {
    title: "سرعت دانلود بالاتر",
    icon: "download",
    description:
      "محدودیت سرعت دانلود سمت تلگرام برای حساب Premium برداشته می‌شود.",
  },
  {
    title: "تبدیل ویس به متن",
    icon: "voice",
    description: "پیام‌های صوتی را به متن تبدیل کن.",
  },
  {
    title: "تبدیل ویدیو مسیج به متن",
    icon: "video",
    description: "محتوای پیام‌های ویدیویی را به متن تبدیل کن.",
  },
  {
    title: "ترجمه زنده گفتگوها",
    icon: "translate",
    description: "گفتگوها و محتوای کانال‌ها را در لحظه ترجمه کن.",
  },
  {
    title: "حریم خصوصی ویس",
    icon: "privacy",
    description:
      "کنترل‌های بیشتری برای تنظیم حریم خصوصی پیام‌های صوتی در اختیار داری.",
  },
  {
    title: "مدیریت پیشرفته چت",
    icon: "settings",
    description: "گفتگوها را بهتر مدیریت و مرتب‌سازی کن.",
  },
  {
    title: "آرشیو خودکار چت‌ها",
    icon: "archive",
    description: "مدیریت خودکار گفتگوهای جدید از افراد غیرمخاطب.",
  },
  {
    title: "مخفی کردن چت‌های جدید",
    icon: "eye",
    description:
      "کنترل بیشتری روی نمایش گفتگوهای جدید از افراد ناشناس داشته باش.",
  },
  {
    title: "مرتب‌سازی پوشه‌ها",
    icon: "sort",
    description: "چیدمان پوشه‌های گفتگو را مطابق نیازت تنظیم کن.",
  },

  {
    title: "استیکرهای اختصاصی Premium",
    icon: "sticker",
    description: "به مجموعه استیکرهای اختصاصی Premium دسترسی داشته باش.",
  },
  {
    title: "ایموجی‌های سفارشی",
    icon: "emoji",
    description: "از ایموجی‌های سفارشی در گفتگوها استفاده کن.",
  },
  {
    title: "واکنش‌های ویژه",
    icon: "reaction",
    description: "به واکنش‌های اختصاصی بیشتری دسترسی داشته باش.",
  },
  {
    title: "واکنش با ایموجی سفارشی",
    icon: "heart",
    description: "برای واکنش به پیام‌ها از ایموجی‌های سفارشی استفاده کن.",
  },
  {
    title: "واکنش‌های بیشتر",
    icon: "spark",
    description: "گزینه‌های بیشتری برای واکنش به پیام‌ها در اختیار داشته باش.",
  },
  {
    title: "وضعیت ایموجی",
    icon: "status",
    description: "یک ایموجی را به‌عنوان وضعیت پروفایل خود نمایش بده.",
  },
  {
    title: "نشان Premium",
    icon: "badge",
    description: "نشان ویژه Premium کنار نامت در تلگرام نمایش داده می‌شود.",
  },
  {
    title: "آیکون‌های اختصاصی برنامه",
    icon: "app",
    description: "آیکون برنامه تلگرام را از میان گزینه‌های ویژه تغییر بده.",
  },
  {
    title: "عکس پروفایل متحرک",
    icon: "profile",
    description:
      "تصویر متحرک پروفایلت در بخش‌های مختلف تلگرام نمایش داده می‌شود.",
  },
  {
    title: "حذف تبلیغات رسمی",
    icon: "ad",
    description:
      "پیام‌های تبلیغاتی رسمی تلگرام در کانال‌های عمومی بزرگ برایت نمایش داده نمی‌شوند.",
  },

  {
    title: "اولویت نمایش استوری",
    icon: "story",
    description:
      "استوری‌های کاربران Premium در فهرست استوری‌ها اولویت نمایش دارند.",
  },
  {
    title: "حالت مخفی استوری",
    icon: "stealth",
    description: "از حالت مخفی برای مشاهده استوری‌ها استفاده کن.",
  },
  {
    title: "تاریخچه بازدید استوری",
    icon: "history",
    description: "فهرست کامل بازدیدکنندگان استوری را حتی پس از انقضای آن ببین.",
  },
  {
    title: "زمان انقضای دلخواه",
    icon: "clock",
    description: "برای استوری‌ها زمان انقضای دلخواه انتخاب کن.",
  },
  {
    title: "ذخیره استوری در گالری",
    icon: "gallery",
    description: "استوری‌های غیرمحافظت‌شده دیگران را ذخیره کن.",
  },
  {
    title: "کیفیت بالاتر استوری",
    icon: "quality",
    description: "استوری‌ها را با کیفیت بالاتری مشاهده کن.",
  },
  {
    title: "لینک در کپشن استوری",
    icon: "link",
    description: "در کپشن استوری از لینک‌ها استفاده کن.",
  },
  {
    title: "قالب‌بندی متن استوری",
    icon: "text",
    description: "متن استوری را با قالب‌بندی‌های متنوع‌تر منتشر کن.",
  },
  {
    title: "استوری با پس‌زمینه دلخواه",
    icon: "wallpaper",
    description: "از گزینه‌های بیشتر برای شخصی‌سازی ظاهر استوری استفاده کن.",
  },
  {
    title: "کنترل بیشتر استوری",
    icon: "settings",
    description:
      "گزینه‌های بیشتری برای شخصی‌سازی انتشار استوری در اختیار داشته باش.",
  },

  {
    title: "رنگ پروفایل اختصاصی",
    icon: "palette",
    description: "رنگ‌های اختصاصی برای ظاهر پروفایل انتخاب کن.",
  },
  {
    title: "پس‌زمینه ایموجی پروفایل",
    icon: "emoji",
    description: "برای ظاهر پروفایل از پس‌زمینه‌های ایموجی استفاده کن.",
  },
  {
    title: "رنگ اختصاصی پیام‌ها",
    icon: "message",
    description: "ظاهر پیام‌ها را با رنگ‌های اختصاصی شخصی‌سازی کن.",
  },
  {
    title: "والپیپر اختصاصی چت",
    icon: "wallpaper",
    description: "برای گفتگوها پس‌زمینه اختصاصی انتخاب کن.",
  },
  {
    title: "جلوه‌های ویژه پیام",
    icon: "spark",
    description: "از افکت‌های ویژه برای ارسال پیام استفاده کن.",
  },
  {
    title: "تگ پیام‌های ذخیره‌شده",
    icon: "tag",
    description: "پیام‌های ذخیره‌شده را با تگ‌های اختصاصی دسته‌بندی کن.",
  },
  {
    title: "تقویت کانال و گروه",
    icon: "boost",
    description: "به کانال‌ها و گروه‌ها Boost اختصاص بده.",
  },
  {
    title: "آیکون اختصاصی موضوعات",
    icon: "topic",
    description: "برای موضوعات انجمن‌ها از ایموجی اختصاصی استفاده کن.",
  },
  {
    title: "ساخت فهرست کارها",
    icon: "todo",
    description: "فهرست کارها را مستقیماً در تلگرام ایجاد و منتشر کن.",
  },
  {
    title: "پیام پولی",
    icon: "coin",
    description: "برای دریافت پیام از کاربران جدید، پرداخت Stars تعیین کن.",
  },

  {
    title: "جلوگیری از فوروارد",
    icon: "lock",
    description: "در گفتگوهای خصوصی امکان محافظت از محتوای گفتگو را فعال کن.",
  },
  {
    title: "ابزارهای هوش مصنوعی",
    icon: "ai",
    description:
      "به تعداد بیشتری تبدیل و بازنویسی متن با قابلیت‌های هوش مصنوعی دسترسی داشته باش.",
  },
  {
    title: "تبدیل متن با AI",
    icon: "magic",
    description: "متن را با ابزارهای هوش مصنوعی بازنویسی یا اصلاح کن.",
  },
  {
    title: "خلاصه‌سازی متن با AI",
    icon: "summary",
    description:
      "برای خلاصه‌سازی و تغییر متن از ابزارهای هوش مصنوعی استفاده کن.",
  },
  {
    title: "شخصی‌سازی بیشتر پروفایل",
    icon: "profile",
    description: "از گزینه‌های بیشتر برای شخصی‌سازی ظاهر حساب استفاده کن.",
  },
  {
    title: "امکانات بیشتر مدیریت حساب",
    icon: "settings",
    description:
      "کنترل‌های بیشتری برای مدیریت تجربه تلگرام در اختیار داشته باش.",
  },
  {
    title: "امکانات بیشتر پیام‌رسانی",
    icon: "message",
    description: "از قابلیت‌های اختصاصی Premium در گفتگوها استفاده کن.",
  },
  {
    title: "امکانات بیشتر رسانه",
    icon: "gallery",
    description: "از قابلیت‌های بیشتر برای کار با رسانه‌ها بهره ببر.",
  },
  {
    title: "تجربه شخصی‌سازی‌شده",
    icon: "star",
    description: "بخش‌های مختلف تلگرام را بیشتر مطابق سلیقه خود تنظیم کن.",
  },
  {
    title: "دسترسی به قابلیت‌های جدید",
    icon: "crown",
    description:
      "از قابلیت‌های جدیدی که تلگرام برای Premium ارائه می‌کند بهره‌مند شو.",
  },
];

const glyphs: Record<string, string> = {
  channels: "M4 20V7l8-4 8 4v13 M8 20v-6h8v6 M8 8h.01 M16 8h.01",
  groups:
    "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M16 11a3 3 0 1 0 0-6 M2 20c0-4 2-6 6-6s6 2 6 6 M14 14c4 0 7 2 7 6",
  pin: "M8 3h8l-1 6 3 3v2H6v-2l3-3-1-6 M12 14v8",
  folder: "M3 6h7l2 2h9v11H3z",
  chat: "M3 4h18v13H9l-5 4v-4H3z",
  link: "M9 15l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0 M15 9l2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0 M8 12h8",
  text: "M4 5h16 M12 5v15 M8 20h8",
  gif: "M4 5h16v14H4z M8 10h3v4H8z M15 10h2 M15 14h2",
  sticker: "M4 4h16v11l-5 5H4z M15 20v-5h5",
  caption: "M4 5h16 M4 10h12 M4 15h16 M4 20h8",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 15v5h16v-5",
  download: "M12 3v13 M7 11l5 5 5-5 M4 19h16",
  voice:
    "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3 M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M8 22h8",
  video: "M3 6h13v12H3z M16 10l5-3v10l-5-3z",
  translate:
    "M3 5h12 M9 3v2 M5 9c2 4 5 6 9 7 M14 9c-2 4-5 6-9 7 M16 14h5l-3 6z",
  privacy: "M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6z M9 12l2 2 4-5",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2",
  archive: "M3 5h18v4H3z M5 9v11h14V9 M9 13h6",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  sort: "M5 5h14 M5 12h10 M5 19h6",
  emoji:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M8 10h.01 M16 10h.01 M8 14s2 4 8 0",
  reaction:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M8 13s2 4 8 0 M8 9h.01 M16 9h.01",
  heart: "M12 20S3 14 3 8a4 4 0 0 1 9-2 4 4 0 0 1 9 2c0 6-9 12-9 12z",
  spark: "M12 2l2 7 7 3-7 2-2 8-2-8-7-2 7-3z",
  status: "M12 3l2 6 6 3-6 2-2 7-2-7-6-2 6-3z",
  badge: "M12 2l3 3 5 1-1 5 1 5-5 1-3 3-3-3-5-1 1-5-1-5 5-1z M9 12l2 2 4-4",
  app: "M5 3h14v18H5z M9 7h6 M9 17h6",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21c0-4 3-7 8-7s8 3 8 7",
  ad: "M3 5h18v14H3z M7 9h10 M7 13h6 M7 16h3",
  story: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l4 2",
  stealth: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M4 4l16 16",
  history: "M3 12a9 9 0 1 0 3-7 M3 4v5h5 M12 7v5l4 2",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l4 2",
  gallery: "M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M8 8h.01",
  quality: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  wallpaper: "M3 4h18v16H3z M3 16l6-6 4 4 3-3 5 5",
  palette:
    "M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h4a4 4 0 0 0 4-4c0-3-4-6-9-6z M7 10h.01 M11 7h.01 M16 9h.01",
  message: "M3 4h18v13H9l-6 4z M7 9h10 M7 13h6",
  tag: "M3 4h10l8 8-9 9-9-9z M8 9h.01",
  boost: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  topic: "M4 4h16v16H4z M8 8h8 M8 12h5 M8 16h8",
  todo: "M4 4h16v16H4z M7 9l2 2 3-4 M7 16h10",
  coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v10 M15 9c-1-2-6-2-6 1s6 1 6 4-5 3-6 1",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  ai: "M12 2l2 7 7 3-7 2-2 8-2-8-7-2 7-3z",
  magic: "M4 20L17 7 M14 4l6 6 M5 5l2 2 M19 16l2 2",
  summary: "M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h5",
  star: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  crown: "M3 7l5 5 4-8 4 8 5-5-2 13H5z",
};

function AncientGlyph({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function CurrencyGlyph({ currency }: { currency: Currency }) {
  const paths: Record<Currency, string> = {
    usdt: "M12 3v18 M17 7c-1-3-10-3-10 1s10 3 10 7-9 5-10 1",
    ton: "M4 8l4-5h8l4 5-8 13z M4 8h16 M8 3l4 18 4-18",
    stars: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={paths[currency]} />
    </svg>
  );
}

export default function PremiumPopup({
  sessionId,
  onClose,
}: PremiumPopupProps) {
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  const [invoicePrices, setInvoicePrices] = useState<InvoicePrices>({
    TMN: null,
    USDT: null,
    GRAM: null,
    XTR: null,
  });

  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [usernameWarning, setUsernameWarning] = useState(false);
  const [usernameHelpOpen, setUsernameHelpOpen] = useState(false);
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [closingCard, setClosingCard] = useState(false);
  const [activeCurrency, setActiveCurrency] = useState<Currency | null>(null);
  const [expandedFeature, setExpandedFeature] = useState<number | null>(null);
  const switchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orderIdempotencyKey = useRef<string | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [premiumPrices, setPremiumPrices] = useState<PremiumPrice[]>([]);
  const [pricesLoading, setPricesLoading] = useState(true);
  const [pricesError, setPricesError] = useState(false);
  const [exchangeRates, setExchangeRates] = useState<
    ExchangeRatesResponse["rates"] | null
  >(null);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState(false);

  const [starsPrice, setStarsPrice] = useState<number | null>(null);
  const [starsLoading, setStarsLoading] = useState(false);
  const [starsError, setStarsError] = useState(false);

  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId);
  const usernameError = getUsernameError(username);
  const showUsernameError = usernameTouched && !!usernameError;

  const selectedPrice = premiumPrices.find(
    (price) => price.durationMonths === Number(selectedPlanId),
  );

  useEffect(() => {
    return () => {
      if (switchTimer.current) clearTimeout(switchTimer.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadPrices() {
      try {
        setPricesLoading(true);
        setPricesError(false);

        const prices = await fetchPremiumPrices();

        if (!cancelled) {
          setPremiumPrices(prices);
        }
      } catch (error) {
        console.error("[Original Net] Premium pricing error:", error);

        if (!cancelled) {
          setPricesError(true);
        }
      } finally {
        if (!cancelled) {
          setPricesLoading(false);
        }
      }
    }

    loadPrices();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadExchangeRates() {
      try {
        setRatesLoading(true);
        setRatesError(false);

        const rates = await fetchExchangeRates();

        if (!cancelled) {
          setExchangeRates(rates);
        }
      } catch (error) {
        console.error("[Original Net] Exchange rates error:", error);

        if (!cancelled) {
          setRatesError(true);
        }
      } finally {
        if (!cancelled) {
          setRatesLoading(false);
        }
      }
    }

    loadExchangeRates();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (activeCurrency !== "stars" || !selectedPrice) {
      setStarsPrice(null);
      setStarsLoading(false);
      setStarsError(false);
      return;
    }

    const controller = new AbortController();
    const amountUsdt = selectedPrice.sellPrice;

    async function loadStarsPrice() {
      try {
        setStarsPrice(null);
        setStarsLoading(true);
        setStarsError(false);

        const result = await fetchStarsConversion(
          amountUsdt,
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setStarsPrice(result);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("[Original Net] Stars conversion error:", error);

        setStarsError(true);
      } finally {
        if (!controller.signal.aborted) {
          setStarsLoading(false);
        }
      }
    }

    loadStarsPrice();

    return () => {
      controller.abort();
    };
  }, [activeCurrency, selectedPrice?.sellPrice]);

  const selectPlan = (id: string) => {
    if (switchTimer.current) clearTimeout(switchTimer.current);
    setUsernameWarning(false);

    if (selectedPlanId === id) {
      setClosingCard(true);
      switchTimer.current = setTimeout(() => {
        setSelectedPlanId(null);
        setClosingCard(false);
        setActiveCurrency(null);
        setExpandedFeature(null);
      }, 320);
      return;
    }

    if (selectedPlanId) {
      setClosingCard(true);
      switchTimer.current = setTimeout(() => {
        setSelectedPlanId(id);
        setClosingCard(false);
        setActiveCurrency(null);
        setExpandedFeature(null);
      }, 320);
    } else {
      setSelectedPlanId(id);
      setActiveCurrency(null);
      setExpandedFeature(null);
    }
  };

  const getCurrencyPrice = () => {
    if (pricesLoading) return "در حال دریافت قیمت...";

    if (pricesError) return "خطا در دریافت قیمت";

    if (!selectedPrice) return "قیمت این پلن موجود نیست";

    if (activeCurrency === "stars") {
      if (starsLoading) return "در حال محاسبه Stars...";

      if (starsError) return "خطا در محاسبه Stars";

      if (starsPrice === null) return "قیمت Stars موجود نیست";

      return `${new Intl.NumberFormat("fa-IR").format(starsPrice)} STARS`;
    }

    if (activeCurrency === "usdt") {
      return `${selectedPrice.sellPrice.toFixed(2)} USDT`;
    }

    if (activeCurrency === "ton") {
      if (ratesLoading) return "در حال دریافت نرخ ارز...";

      if (ratesError || !exchangeRates) {
        return "خطا در دریافت نرخ ارز";
      }

      const gramPrice =
        selectedPrice.sellPrice / exchangeRates.gramUsdt.sell.value;

      return `${gramPrice.toFixed(4)} GRAM`;
    }

    return "";
  };

  const openPremiumInvoice = async () => {
    if (!selectedPlan || !selectedPrice) return;

    if (usernameError) {
      setUsernameTouched(true);
      return;
    }

    try {
      setInvoiceLoading(true);
      setInvoiceError("");

      // دریافت نرخ ارز در صورت نبودن اطلاعات
      const rates = exchangeRates ?? (await fetchExchangeRates());

      if (!exchangeRates) {
        setExchangeRates(rates);
      }

      // محاسبه قیمت‌ها
      const usdt = selectedPrice.sellPrice;

      const tmn = Math.round(usdt * rates.usdtTmn.sell.value);

      const gram = Number((usdt / rates.gramUsdt.sell.value).toFixed(4));

      // دریافت قیمت Stars
      const stars = await fetchStarsConversion(
        usdt,
        new AbortController().signal,
      );

      setInvoicePrices({
        TMN: tmn,
        USDT: usdt,
        GRAM: gram,
        XTR: stars,
      });

      orderIdempotencyKey.current = crypto.randomUUID();

      setInvoiceOpen(true);
    } catch (error) {
      console.error("[Original Net] Invoice error:", error);
      setInvoiceError("دریافت اطلاعات فاکتور ناموفق بود.");
    } finally {
      setInvoiceLoading(false);
    }
  };

  return (
    <div className="product-popup-overlay" onClick={onClose}>
      <section
        className="product-popup premium-popup"
        role="dialog"
        aria-modal="true"
        aria-label="خرید تلگرام پریمیوم"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="product-popup__close"
          type="button"
          onClick={onClose}
          aria-label="بستن"
        >
          ×
        </button>

        <div className="product-popup__visual premium-popup__visual">
          {!videoFailed && (
            <video
              className="product-popup__video"
              src="/videos/premium-stars/premium.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              aria-hidden="true"
            />
          )}

          <div className="product-popup__visual-content">
            <h2 className="product-popup__visual-title">TELEGRAM PREMIUM</h2>
            <p className="product-popup__visual-caption">
              ENTER THE PREMIUM REALM
            </p>
          </div>
        </div>

        <div className="product-popup__body premium-popup__body">
          <div className="premium-popup__intro">
            <h3>پریمیوم دروازه‌ی ورود به دنیای تلگرام</h3>
            <p>برای چه مدتی می‌خوای همراه ما باشی؟</p>
          </div>

          <div className="premium-popup__plans">
            {plans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                aria-pressed={selectedPlanId === plan.id}
                onClick={() => selectPlan(plan.id)}
                className={[
                  "premium-plan",
                  `premium-plan--${plan.theme}`,
                  selectedPlanId === plan.id ? "is-selected" : "",
                ].join(" ")}
              >
                <span className="premium-plan__smoke" aria-hidden="true" />
                <span className="premium-plan__surface" aria-hidden="true" />

                <span className="premium-plan__rune" aria-hidden="true">
                  <svg viewBox="0 0 24 26" fill="none">
                    <path d={plan.rune} />
                    <path d="M12 4v18M4 12h16" className="rune-cross" />
                  </svg>
                </span>

                <span className="premium-plan__info">
                  <span className="premium-plan__duration">
                    {plan.duration}
                  </span>
                  <span className="premium-plan__name">{plan.name}</span>
                  <span className="premium-plan__divider" />
                  <span className="premium-plan__caption">
                    TELEGRAM PREMIUM
                  </span>
                </span>

                <span className="premium-plan__corner" aria-hidden="true">
                  ◆
                </span>
              </button>
            ))}
          </div>

          {selectedPlan && (
            <section
              key={selectedPlan.id}
              className={[
                "premium-details",
                `premium-details--${selectedPlan.theme}`,
                closingCard ? "is-closing" : "is-opening",
              ].join(" ")}
              aria-label={`جزئیات اشتراک ${selectedPlan.duration}`}
            >
              <div className="premium-details__top">
                <div className="premium-details__rune">
                  <svg viewBox="0 0 24 26" fill="none">
                    <path d={selectedPlan.rune} />
                    <path d="M12 4v18M4 12h16" className="rune-cross" />
                  </svg>
                </div>

                <div className="premium-details__heading">
                  <span>{selectedPlan.duration}</span>
                  <h3>{selectedPlan.name}</h3>
                  <p>{selectedPlan.tagline}</p>
                </div>

                <span className="premium-details__days">
                  {selectedPlan.days}
                </span>
              </div>

              <div className="premium-details__divider" />

              <div className="premium-price">
                <span className="premium-price__label">مبلغ قابل پرداخت</span>
                <strong className="premium-price__toman">
                  {pricesLoading
                    ? "در حال دریافت قیمت..."
                    : pricesError
                      ? "خطا در دریافت قیمت"
                      : !selectedPrice
                        ? "قیمت این پلن موجود نیست"
                        : ratesLoading
                          ? "در حال دریافت نرخ ارز..."
                          : ratesError || !exchangeRates
                            ? "خطا در دریافت نرخ ارز"
                            : `${new Intl.NumberFormat("fa-IR").format(
                                Math.round(
                                  selectedPrice.sellPrice *
                                    exchangeRates.usdtTmn.sell.value,
                                ),
                              )} تومان`}
                </strong>

                <div className="premium-price__currencies">
                  {(["usdt", "ton", "stars"] as Currency[]).map((currency) => (
                    <button
                      type="button"
                      key={currency}
                      className={[
                        "premium-currency",
                        `premium-currency--${currency}`,
                        activeCurrency === currency ? "is-active" : "",
                      ].join(" ")}
                      onClick={() =>
                        setActiveCurrency(
                          activeCurrency === currency ? null : currency,
                        )
                      }
                      aria-pressed={activeCurrency === currency}
                    >
                      <span className="premium-currency__icon">
                        <CurrencyGlyph currency={currency} />
                      </span>
                      <span>
                        {currency === "usdt"
                          ? "USDT"
                          : currency === "ton"
                            ? "GRAM"
                            : "STARS"}
                      </span>
                    </button>
                  ))}
                </div>

                {activeCurrency && (
                  <div
                    key={activeCurrency}
                    className="premium-price__reveal"
                    aria-live="polite"
                  >
                    <span>{activeCurrency.toUpperCase()}</span>
                    <strong>{getCurrencyPrice()}</strong>
                  </div>
                )}
              </div>

              <div className="premium-features">
                <div className="premium-features__heading">
                  <div>
                    <span className="premium-features__eyebrow">
                      THE PREMIUM ARCHIVE
                    </span>
                    <h4>گنجینه امکانات</h4>
                  </div>
                  <span className="premium-features__count">۶۰ قابلیت</span>
                </div>

                <p className="premium-features__hint">
                  برای مشاهده توضیحات هر قابلیت، روی آن بزن.
                </p>

                <div className="premium-features__viewport">
                  <div className="premium-features__grid">
                    {features.map((feature, index) => (
                      <button
                        type="button"
                        key={`${index}-${feature.title}`}
                        className={[
                          "premium-feature",
                          expandedFeature === index ? "is-expanded" : "",
                        ].join(" ")}
                        onClick={() =>
                          setExpandedFeature(
                            expandedFeature === index ? null : index,
                          )
                        }
                        aria-expanded={expandedFeature === index}
                      >
                        <span className="premium-feature__main">
                          <span className="premium-feature__icon">
                            <AncientGlyph path={glyphs[feature.icon]} />
                          </span>
                          <span className="premium-feature__title">
                            {feature.title}
                          </span>
                        </span>

                        {expandedFeature === index && (
                          <span className="premium-feature__description">
                            {feature.description}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="premium-popup__username">
            <h3>نام کاربری مقصد</h3>

            <div
              className={[
                "premium-popup__username-input-wrap",
                showUsernameError ? "has-error" : "",
              ].join(" ")}
            >
              <button
                type="button"
                className="premium-popup__at-icon"
                aria-label="راهنمای نام کاربری"
                aria-expanded={usernameHelpOpen}
                aria-controls="premium-username-help"
                onClick={() => setUsernameHelpOpen((open) => !open)}
              >
                @
              </button>

              <input
                type="text"
                className={[
                  "premium-popup__input-placeholder",
                  !selectedPlan ? "is-locked" : "",
                  showUsernameError ? "is-invalid" : "",
                ].join(" ")}
                placeholder="@username"
                value={username}
                readOnly={!selectedPlan}
                maxLength={33}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setUsernameTouched(true);
                }}
                onClick={() => {
                  if (!selectedPlan) {
                    setUsernameWarning(true);
                  }
                }}
                onBlur={() => {
                  if (username.length > 0) {
                    setUsernameTouched(true);
                  }
                }}
                aria-label="نام کاربری تلگرام مقصد"
                aria-disabled={!selectedPlan}
                aria-invalid={showUsernameError}
                autoComplete="off"
                spellCheck={false}
                dir="ltr"
              />
              {usernameHelpOpen && (
                <div
                  className="premium-popup__help-panel"
                  id="premium-username-help"
                  role="dialog"
                  aria-label="راهنمای قوانین نام کاربری"
                  dir="rtl"
                >
                  <div className="premium-popup__help-header">
                    <span className="premium-popup__help-title">
                      راهنمای نام کاربری
                    </span>

                    <button
                      type="button"
                      className="premium-popup__help-close"
                      aria-label="بستن راهنما"
                      onClick={() => setUsernameHelpOpen(false)}
                    >
                      ×
                    </button>
                  </div>

                  <p className="premium-popup__help-intro">
                    برای ثبت درست نام کاربری، این چند نکته رو رعایت کن:
                  </p>

                  <ul className="premium-popup__help-list">
                    <li>نام کاربری باید با یک حرف انگلیسی شروع بشه.</li>
                    <li>حداقل ۵ و حداکثر ۳۲ کاراکتر داشته باشه.</li>
                    <li>فقط حروف انگلیسی، عدد و آندرلاین (_) مجازه.</li>
                    <li>علامت @ رو می‌تونی وارد کنی یا ننویسی.</li>
                  </ul>

                  <div className="premium-popup__help-example">
                    <span>نمونه درست:</span>
                    <strong dir="ltr">@original_net</strong>
                  </div>
                </div>
              )}
            </div>

            <p>نام کاربری تلگرام خود را بدون اشتباه وارد کنید.</p>

            {usernameWarning && !selectedPlan && (
              <p className="premium-popup__username-warning" role="alert">
                ابتدا یکی از پلن‌های پریمیوم را انتخاب کنید.
              </p>
            )}

            {showUsernameError && selectedPlan && (
              <p className="premium-popup__username-error" role="alert">
                {usernameError}
              </p>
            )}
          </div>

          {selectedPlan && (
            <div
              className={`premium-purchase premium-purchase--${selectedPlan.theme}`}
            >
              <button
                type="button"
                className="premium-purchase__button"
                aria-label="ثبت نهایی و خرید"
                onClick={openPremiumInvoice}
                disabled={invoiceLoading}
              >
                <span className="premium-purchase__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21 8H6" />
                    <path d="M10 20h.01M18 20h.01" />
                    <path d="m10 11 2 2 4-4" />
                  </svg>
                </span>

                <span className="premium-purchase__content">
                  <strong>
                    {invoiceLoading
                      ? "در حال آماده‌سازی فاکتور..."
                      : "ثبت نهایی و خرید"}
                  </strong>{" "}
                  <small>آماده‌ای وارد مرحله ثبت سفارش بشی؟</small>
                </span>

                <span className="premium-purchase__arrow" aria-hidden="true">
                  ←
                </span>
              </button>

              {invoiceError && (
                <p role="alert" className="premium-popup__username-error">
                  {invoiceError}
                </p>
              )}
            </div>
          )}
        </div>
      </section>
      {invoiceOpen && selectedPlan && (
        <div onClick={(event) => event.stopPropagation()}>
          <PremiumInvoice
            plan={{
              name: selectedPlan.name,
              duration: selectedPlan.duration,
              days: selectedPlan.days,
            }}
            prices={invoicePrices}
            username={username}
            onClose={() => setInvoiceOpen(false)}
            onConfirm={async (data) => {
              if (!sessionId) {
                throw new Error(
                  "نشست کاربر معتبر نیست. دوباره وارد Mini App شوید.",
                );
              }

              if (!selectedPrice?.id) {
                throw new Error("شناسه پلن پریمیوم معتبر نیست.");
              }

              if (data.currency !== "TMN" && data.currency !== "GRAM") {
                throw new Error("روش پرداخت انتخاب‌شده پشتیبانی نمی‌شود.");
              }

              if (!orderIdempotencyKey.current) {
                orderIdempotencyKey.current = crypto.randomUUID();
              }

              const orderResult = await createOrder(sessionId, {
                idempotencyKey: orderIdempotencyKey.current,
                currencyCode: data.currency,
                customerNote: data.note,
                items: [
                  {
                    productType: "premium",
                    productRefId: selectedPrice.id,
                    quantity: 1,
                    recipientUsername: data.username,
                  },
                ],
              });

              if (!orderResult.order?.id) {
                throw new Error("شناسه سفارش دریافت نشد.");
              }

              const receiptResult = await createReceiptLink(
                sessionId,
                orderResult.order.id,
              );

              if (!receiptResult.receipt?.botUrl) {
                throw new Error("ساخت لینک ارسال رسید ناموفق بود.");
              }

              return {
                success: true,
                order: {
                  id: orderResult.order.id,
                  orderNumber: orderResult.order.orderNumber,
                  currencyCode: orderResult.order.currencyCode,
                  totalAmount: orderResult.order.totalAmount,
                },
                receipt: receiptResult.receipt,
              };
            }}
          />
        </div>
      )}
    </div>
  );
}
