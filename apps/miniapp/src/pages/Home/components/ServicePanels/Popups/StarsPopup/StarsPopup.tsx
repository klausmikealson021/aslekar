import { useState } from "react";
import "./StarsPopup.css";

interface StarsPopupProps {
  onClose: () => void;
}

const MIN_STARS = 100;
const MAX_STARS = 10_000_000;

export default function StarsPopup({ onClose }: StarsPopupProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [starsAmount, setStarsAmount] = useState("100");

  const numericAmount =
    starsAmount.trim() === "" ? NaN : Number(starsAmount);

  const isValidAmount =
    Number.isInteger(numericAmount) &&
    numericAmount >= MIN_STARS &&
    numericAmount <= MAX_STARS;

  const getAmountWarning = () => {
    if (starsAmount.trim() === "") {
      return "لطفاً تعداد استارز را وارد کنید.";
    }

    if (!Number.isInteger(numericAmount)) {
      return "تعداد استارز باید یک عدد صحیح باشد.";
    }

    if (numericAmount < MIN_STARS) {
      return `حداقل تعداد قابل سفارش ${MIN_STARS.toLocaleString("en-US")} استارز است.`;
    }

    if (numericAmount > MAX_STARS) {
      return `حداکثر تعداد قابل سفارش ${MAX_STARS.toLocaleString("en-US")} استارز است.`;
    }

    return "";
  };

  const changeAmount = (step: number) => {
    const currentAmount = Number(starsAmount);

    if (!Number.isInteger(currentAmount) || starsAmount.trim() === "") {
      setStarsAmount(String(MIN_STARS));
      return;
    }

    setStarsAmount(String(currentAmount + step));
  };

  return (
    <div className="product-popup-overlay" onClick={onClose}>
      <section
        className="product-popup stars-popup"
        role="dialog"
        aria-modal="true"
        aria-label="خرید تلگرام استارز"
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

        <div className="product-popup__visual stars-popup__visual">
          {!videoFailed && (
            <video
              className="product-popup__video"
              src="/videos/premium-stars/stars.mp4"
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
            <h2 className="product-popup__visual-title">TELEGRAM STARS</h2>
            <p className="product-popup__visual-caption">
              POWER YOUR TELEGRAM EXPERIENCE
            </p>
          </div>
        </div>

        <div className="product-popup__body">
          <div className="stars-popup__intro">
            <h3>تعداد استارز موردنظرت را انتخاب کن</h3>
            <p>
              می‌توانی تعداد دلخواه وارد کنی یا از بسته‌های آماده استفاده کنی.
            </p>
          </div>

          <div className="stars-popup__quantity-wrapper">
            <div className="stars-popup__quantity">
              <button
                type="button"
                aria-label="کاهش ۱۰ استارز"
                onClick={() => changeAmount(-10)}
              >
                −
              </button>

              <div className="stars-popup__quantity-input">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={starsAmount}
                  onChange={(event) =>
                    setStarsAmount(event.target.value.replace(/[^0-9]/g, ""))
                  }
                  aria-label="تعداد استارز"
                  aria-invalid={!isValidAmount}
                />
                <span>STARS</span>
              </div>

              <button
                type="button"
                aria-label="افزایش ۱۰ استارز"
                onClick={() => changeAmount(10)}
              >
                +
              </button>
            </div>

            {!isValidAmount && (
              <p className="stars-popup__quantity-warning" role="alert">
                {getAmountWarning()}
              </p>
            )}
          </div>

          <div className="stars-popup__packages-heading">
            <h3>بسته‌های آماده</h3>
            <span>۳۰ بسته متنوع</span>
          </div>

          <div className="stars-popup__packages">
            {[100, 250, 500, 750, 1000, 1500].map((amount) => (
              <button
                type="button"
                className="stars-package"
                key={amount}
              >
                <span className="stars-package__icon">★</span>
                <strong>{amount.toLocaleString("en-US")}</strong>
                <small>STARS</small>
              </button>
            ))}
          </div>

          <button className="stars-popup__more" type="button">
            نمایش بسته‌های بیشتر
            <span>⌄</span>
          </button>

          <div className="stars-popup__username">
            <h3>نام کاربری مقصد</h3>
            <div className="stars-popup__input-placeholder">
              <span>@username</span>
            </div>
            <p>نام کاربری تلگرام خود را بدون اشتباه وارد کنید.</p>
          </div>

          <div className="product-popup__placeholder stars-popup__price">
            <span>مبلغ قابل پرداخت</span>
            <strong>--- تومان</strong>
            <div>
              <span>USD: --</span>
              <span>TON: --</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}