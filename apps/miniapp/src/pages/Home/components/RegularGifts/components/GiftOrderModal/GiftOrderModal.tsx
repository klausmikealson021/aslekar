import { useEffect, useState } from "react";
import {
  X,
  Star,
  Clock3,
  UserRound,
  Minus,
  Plus,
  ChevronDown,
} from "lucide-react";
import GiftAnimation from "../../../../../../components/GiftAnimation";
import type { RegularGift } from "../GiftCard/GiftCard";
import "./GiftOrderModal.css";

type GiftOrderModalProps = {
  gift: RegularGift;
  onClose: () => void;
  serviceFeeStars?: number;
};

export default function GiftOrderModal({
  gift,
  onClose,
  serviceFeeStars = 0,
}: GiftOrderModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [username, setUsername] = useState("");

  const totalUnitPrice = gift.telegramStarsPrice + serviceFeeStars;
  const totalPrice = totalUnitPrice * quantity;

  const animationFile = gift.media.url
    ? gift.media.url.replace(/\.tgs$/i, "")
    : gift.id;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const increaseQuantity = () => {
    setQuantity((current) => current + 1);
  };

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const selectMyAccount = () => {
    // بعداً به اطلاعات حساب تلگرام کاربر متصل می‌شود.
    // فعلاً این گزینه آماده اتصال است.
  };

  const handleContinue = () => {
    // در مرحله بعد به صفحه تأیید و فاکتور متصل می‌شود.
  };

  return (
    <div
      className="gift-order-modal__overlay"
      onClick={onClose}
    >
      <section
        className="gift-order-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`سفارش ${gift.title}`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="gift-order-modal__header">
          <button
            type="button"
            className="gift-order-modal__close"
            onClick={onClose}
            aria-label="بستن"
          >
            <X size={20} />
          </button>

          <span>جزئیات گیفت</span>

          <span className="gift-order-modal__header-spacer" />
        </header>

        <div className="gift-order-modal__body">
          <div className="gift-order-modal__gift">
            <div className="gift-order-modal__image">
              {gift.media.type === "image" && gift.media.url && (
                <img src={gift.media.url} alt={gift.title} />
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

              {gift.media.type === "tgs" && (
                <GiftAnimation
                  gift={animationFile}
                  className="gift-order-modal__animation"
                />
              )}

              {gift.media.type === "unavailable" && (
                <div className="gift-order-modal__placeholder">
                  <Star size={36} />
                </div>
              )}
            </div>

            <h2>{gift.title}</h2>

            <span className="gift-order-modal__category">
              TELEGRAM DIGITAL GIFT
            </span>

            <div className="gift-order-modal__original-price">
              <Star size={15} />
              <span>
                {gift.telegramStarsPrice.toLocaleString("en-US")} Stars
              </span>
            </div>

            <p className="gift-order-modal__description">
              {`یک انتخاب خاص برای هدیه دادن ${gift.title}؛ لحظه‌ای ماندگار در دنیای تلگرام.`}
            </p>
          </div>

          <div className="gift-order-modal__divider" />

          <div className="gift-order-modal__pricing">
            <div className="gift-order-modal__price-row">
              <span>قیمت اصلی گیفت</span>
              <strong>
                {gift.telegramStarsPrice.toLocaleString("en-US")} ⭐
              </strong>
            </div>

            <div className="gift-order-modal__price-row">
              <span>سود فروشگاه</span>
              <strong>
                {serviceFeeStars.toLocaleString("en-US")} ⭐
              </strong>
            </div>

            <div className="gift-order-modal__price-row gift-order-modal__price-row--total">
              <span>قیمت نهایی هر گیفت</span>
              <strong>
                {totalUnitPrice.toLocaleString("en-US")} ⭐
              </strong>
            </div>

            <div className="gift-order-modal__exchange">
              {gift.prices?.toman && (
                <span>{gift.prices.toman} تومان</span>
              )}

              {gift.prices?.usdt && (
                <span>{gift.prices.usdt} USDT</span>
              )}

              {gift.prices?.gram && (
                <span>{gift.prices.gram} TON</span>
              )}

              <button
                type="button"
                className="gift-order-modal__update"
                title="زمان آخرین به‌روزرسانی قیمت"
              >
                <Clock3 size={15} />
              </button>
            </div>
          </div>

          <div className="gift-order-modal__divider" />

          <div className="gift-order-modal__recipient">
            <label htmlFor="gift-recipient">
              یوزرنیم گیرنده
            </label>

            <input
              id="gift-recipient"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="@username"
              dir="ltr"
              autoComplete="off"
            />

            <button
              type="button"
              className="gift-order-modal__my-account"
              onClick={selectMyAccount}
            >
              <UserRound size={16} />
              ارسال برای خودم
            </button>
          </div>

          <div className="gift-order-modal__quantity">
            <span>تعداد گیفت</span>

            <div className="gift-order-modal__quantity-control">
              <button
                type="button"
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
                aria-label="کاهش تعداد"
              >
                <Minus size={16} />
              </button>

              <strong>{quantity}</strong>

              <button
                type="button"
                onClick={increaseQuantity}
                aria-label="افزایش تعداد"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="gift-order-modal__final-total">
            <span>مجموع سفارش</span>
            <strong>
              {totalPrice.toLocaleString("en-US")} ⭐
            </strong>
          </div>

          <button
            type="button"
            className="gift-order-modal__continue"
            onClick={handleContinue}
          >
            ادامه خرید
            <ChevronDown size={18} />
          </button>

          <div className="gift-order-modal__delivery">
            <span>روش تحویل: دستی</span>
            <span>زمان تحویل: در ادامه سفارش</span>
          </div>
        </div>
      </section>
    </div>
  );
}