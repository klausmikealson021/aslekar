import { useState } from "react";
import { Gift, Star, Clock3, AlertCircle } from "lucide-react";
import GiftAnimation from "../../../../../../components/GiftAnimation";
import GiftOrderModal from "../GiftOrderModal/GiftOrderModal";
import "./GiftCard.css";

export type RegularGift = {
  id: string;
  title: string;
  emoji?: string;

  media: {
    type: "image" | "tgs" | "webm" | "unavailable";
    url?: string;
  };

  telegramStarsPrice: number;
  convertStars?: number;
  profitStars?: number;
  sellPriceStars?: number;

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

  updatedAt?: string;
};

type GiftCardProps = {
  gift: RegularGift;
  sessionId: string | null;
};

export default function GiftCard({ gift, sessionId }: GiftCardProps) {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const isAvailable = gift.availability === "available";

  const stockText = gift.isLimited
    ? gift.remainingCount !== undefined
      ? `باقی‌مانده: ${gift.remainingCount.toLocaleString("en-US")}`
      : "محدود"
    : "بدون محدودیت اعلام‌شده";

  const animationFile = gift.media.url
    ? gift.media.url.replace(/\.tgs$/i, "")
    : gift.id;

  return (
    <>
      <article
        className={`gift-card ${
          isAvailable ? "gift-card--available" : "gift-card--unavailable"
        }`}
      >
        <div className="gift-card__media">
          {gift.media.type === "image" && gift.media.url && (
            <img src={gift.media.url} alt={gift.title} loading="lazy" />
          )}

          {gift.media.type === "webm" && gift.media.url && (
            <video src={gift.media.url} autoPlay muted loop playsInline />
          )}

          {gift.media.type === "tgs" && (
            <GiftAnimation
              gift={animationFile}
              className="gift-card__animation"
            />
          )}

          {(gift.media.type === "unavailable" ||
            (!gift.media.url && gift.media.type !== "tgs")) && (
            <div className="gift-card__media-placeholder">
              <Gift size={34} strokeWidth={1.4} />
              <span>تصویر در دسترس نیست</span>
            </div>
          )}

          {gift.isLimited && <span className="gift-card__limited">محدود</span>}
        </div>

        <div className="gift-card__content">
          <h3 className="gift-card__title">{gift.title}</h3>

          <div className="gift-card__telegram-price">
            <Star size={14} />
            <span>
              {" "}
              {(gift.sellPriceStars ?? gift.telegramStarsPrice).toLocaleString(
                "en-US",
              )}{" "}
              Stars
            </span>
          </div>

          <div className="gift-card__details">
            {gift.isLimited && (
              <span>
                <Clock3 size={12} />
                {stockText}
              </span>
            )}

            {gift.requiresPremium && <span>نیازمند Premium</span>}
          </div>

          {gift.availability === "sold_out" && (
            <div className="gift-card__status">
              <AlertCircle size={14} />
              ناموجود
            </div>
          )}

          {gift.availability === "unavailable" && (
            <div className="gift-card__status">اطلاعات موجود نیست</div>
          )}

          {isAvailable && (
            <button
              type="button"
              className="gift-card__availability"
              onClick={() => setIsOrderModalOpen(true)}
            >
              آماده سفارش
            </button>
          )}
        </div>
      </article>

      {isOrderModalOpen && (
        <GiftOrderModal
          gift={gift}
          sessionId={sessionId}
          onClose={() => setIsOrderModalOpen(false)}
        />
      )}
    </>
  );
}
