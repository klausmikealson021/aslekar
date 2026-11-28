
import { useState } from "react";
import "./StarsPopup.css";

interface StarsPopupProps {
  onClose: () => void;
}

export default function StarsPopup({ onClose }: StarsPopupProps) {
  const [videoFailed, setVideoFailed] = useState(false);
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
            <p>می‌توانی تعداد دلخواه وارد کنی یا از بسته‌های آماده استفاده کنی.</p>
          </div>

          <div className="stars-popup__quantity">
            <button type="button" aria-label="کاهش تعداد">−</button>
            <div>
              <strong>100</strong>
              <span>STARS</span>
            </div>
            <button type="button" aria-label="افزایش تعداد">+</button>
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
