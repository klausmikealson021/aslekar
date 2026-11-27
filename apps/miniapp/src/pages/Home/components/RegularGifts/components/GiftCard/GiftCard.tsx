
import { Gift, Star, Clock3, AlertCircle } from "lucide-react";
import "./GiftCard.css";

export type RegularGift = {
  id: string;
  title: string;

  // آدرس فایل رسانه‌ای که از بک‌اند آماده شده است
  media: {
    type: "image" | "tgs" | "webm" | "unavailable";
    url?: string;
  };

  // قیمت اصلی خرید گیفت در تلگرام
  telegramStarsPrice: number;

  // قیمت‌های محاسبه‌شده توسط بک‌اند
  prices?: {
    toman?: string;
    usdt?: string;
    gram?: string;
    stars?: string;
  };

  availability: "available" | "sold_out" | "unavailable";

  isLimited?: boolean;
  remainingCount?: number;
  totalCount?: number;

  requiresPremium?: boolean;
  isBirthdayGift?: boolean;

  // زمان آخرین به‌روزرسانی اطلاعات از منبع
  updatedAt?: string;
};

type GiftCardProps = {
  gift: RegularGift;
};

export default function GiftCard({ gift }: GiftCardProps) {
  const isAvailable = gift.availability === "available";

  const stockText = gift.isLimited
    ? gift.remainingCount !== undefined
      ? `باقی‌مانده: ${gift.remainingCount.toLocaleString("en-US")}`
      : "محدود"
    : "بدون محدودیت اعلام‌شده";

  return (
    <article
      className={`gift-card ${
        isAvailable ? "gift-card--available" : "gift-card--unavailable"
      }`}
    >
      <div className="gift-card__media">
        {gift.media.type === "image" && gift.media.url && (
          <img
            src={gift.media.url}
            alt={gift.title}
            loading="lazy"
          />
        )}

        {gift.media.type === "webm" && gift.media.url && (
          <video
            src={gift.media.url}
            autoPlay
            muted
            loop
            playsInline
          />
        )}

        {(gift.media.type === "tgs" ||
          gift.media.type === "unavailable" ||
          !gift.media.url) && (
          <div className="gift-card__media-placeholder">
            <Gift size={34} strokeWidth={1.4} />
            <span>
              {gift.media.type === "tgs"
                ? "انیمیشن گیفت"
                : "تصویر در دسترس نیست"}
            </span>
          </div>
        )}

        {gift.isLimited && (
          <span className="gift-card__limited">
            محدود
          </span>
        )}

        {gift.isBirthdayGift && (
          <span className="gift-card__occasion">
            مناسبتی
          </span>
        )}
      </div>

      <div className="gift-card__content">
        <h3 className="gift-card__title">{gift.title}</h3>

        <div className="gift-card__telegram-price">
          <Star size={14} />
          <span>
            {gift.telegramStarsPrice.toLocaleString("en-US")} Stars
          </span>
        </div>

        <div className="gift-card__main-price">
          <span className="gift-card__price-label">
            قیمت فروش
          </span>

          {gift.prices?.toman ? (
            <strong>{gift.prices.toman} تومان</strong>
          ) : (
            <span className="gift-card__price-unavailable">
              قیمت در دسترس نیست
            </span>
          )}
        </div>

        <div className="gift-card__exchange-prices">
          {gift.prices?.usdt && (
            <span>USDT: {gift.prices.usdt}</span>
          )}

          {gift.prices?.gram && (
            <span>GRAM: {gift.prices.gram}</span>
          )}

          {gift.prices?.stars && (
            <span>STARS: {gift.prices.stars}</span>
          )}
        </div>

        <div className="gift-card__details">
          {gift.isLimited && (
            <span>
              <Clock3 size={12} />
              {stockText}
            </span>
          )}

          {gift.requiresPremium && (
            <span>نیازمند Premium</span>
          )}
        </div>

        {gift.availability === "sold_out" && (
          <div className="gift-card__status">
            <AlertCircle size={14} />
            ناموجود
          </div>
        )}

        {gift.availability === "unavailable" && (
          <div className="gift-card__status">
            اطلاعات موجود نیست
          </div>
        )}

        {gift.availability === "available" && (
          <div className="gift-card__availability">
            آماده سفارش
          </div>
        )}
      </div>
    </article>
  );
}
