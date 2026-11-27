
/* =========================================
   Collectible Gift Types
   ORIGINAL NET
========================================= */

/* منبع دریافت اطلاعات */
export type CollectibleGiftSource =
  | "telegram"
  | "fragment"
  | "getgems"
  | "mrkt"
  | "tonnel"
  | "originalnet";

/* وضعیت رسانه گیفت */
export type GiftMediaType =
  | "image"
  | "tgs"
  | "webm"
  | "unavailable";

/* رسانه */
export interface CollectibleGiftMedia {
  type: GiftMediaType;
  url?: string;
  thumbnailUrl?: string;
}

/* میزان کمیابی رسمی ویژگی */
export interface GiftAttributeRarity {
  value: number;
  unit: "permille";
  source: "telegram";
}

/* ویژگی‌های گیفت */
export interface GiftAttribute {
  name: string;
  media?: CollectibleGiftMedia;
  rarity?: GiftAttributeRarity;
}

/* مجموعه ویژگی‌های گیفت */
export interface CollectibleGiftAttributes {
  model?: GiftAttribute;
  pattern?: GiftAttribute;
  backdrop?: GiftAttribute;
}

/* ارز و قیمت */
export type GiftCurrency =
  | "TON"
  | "STARS"
  | "GRAM"
  | "USDT";

/* قیمت اصلی در منبع فروش */
export interface OriginalGiftPrice {
  amount: number;
  currency: GiftCurrency;
}

/* قیمت‌های تبدیل‌شده توسط بک‌اند */
export interface GiftDisplayPrices {
  toman?: number;
  usdt?: number;
  gram?: number;
  stars?: number;
}

/* نوع فروش */
export type GiftSaleType =
  | "fixed_price"
  | "auction"
  | "offer"
  | "not_listed";

/* وضعیت فروش */
export type GiftSaleStatus =
  | "available"
  | "sold"
  | "unavailable";

/* اطلاعات مزایده */
export interface GiftAuction {
  currentBid?: OriginalGiftPrice;
  highestBid?: OriginalGiftPrice;
  endsAt?: string;
}

/* پیشنهادهای ثبت‌شده */
export interface GiftOffer {
  amount: number;
  currency: GiftCurrency;
  createdAt?: string;
}

/* اطلاعات فروش */
export interface CollectibleGiftSale {
  type: GiftSaleType;
  status: GiftSaleStatus;
  originalPrice?: OriginalGiftPrice;
  displayPrices?: GiftDisplayPrices;
  auction?: GiftAuction;
  recentOffers?: GiftOffer[];
}

/* اطلاعات مالکیت تلگرام */
export interface TelegramGiftOwner {
  name?: string;
  peerId?: string;
}

/* اطلاعات کیف پول مالک */
export interface WalletGiftOwner {
  address?: string;
}

/* اطلاعات پروفایل میزبان */
export interface GiftHostingProfile {
  peerId?: string;
  name?: string;
}

/* اطلاعات مالکیت */
export interface CollectibleGiftOwnership {
  telegramOwner?: TelegramGiftOwner;
  walletOwner?: WalletGiftOwner;
  hostingProfile?: GiftHostingProfile;
}

/* اطلاعات منبع و زمان به‌روزرسانی */
export interface CollectibleGiftSourceInfo {
  provider: CollectibleGiftSource;
  url?: string;
  updatedAt?: string;
}

/* ساختار اصلی گیفت کلکسیونی */
export interface CollectibleGift {
  id: string;
  giftId?: string;

  title: string;
  slug?: string;
  number?: number;

  media: CollectibleGiftMedia;

  attributes: CollectibleGiftAttributes;

  sale: CollectibleGiftSale;

  ownership?: CollectibleGiftOwnership;

  source: CollectibleGiftSourceInfo;
}

/* پاسخ لیست گیفت‌ها از API */
export interface CollectibleGiftsResponse {
  items: CollectibleGift[];
  total?: number;
  nextOffset?: string;
  updatedAt?: string;
}
