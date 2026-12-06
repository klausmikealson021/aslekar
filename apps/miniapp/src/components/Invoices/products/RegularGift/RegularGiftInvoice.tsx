import { useEffect, useState } from "react";
import { openTelegramUrl } from "../../../../telegram/links";
import GiftAnimation from "../../../GiftAnimation";
import type { RegularGift } from "../../../../pages/Home/components/RegularGifts/components/GiftCard/GiftCard";

import "../Stars/StarsInvoice.css";
import "./RegularGiftInvoice.css";

type InvoiceCurrency = "TMN" | "USDT" | "GRAM";
type PaymentCurrency = "TMN" | "GRAM";

interface RegularGiftInvoiceProps {
  gift: RegularGift;
  quantity: number;
  unitPriceStars: number;
  username: string;
  prices: {
    TMN: number;
    USDT: number;
    GRAM: number;
  };
  onClose: () => void;
  onConfirm: (data: {
    username: string;
    note: string;
    currency: PaymentCurrency;
  }) => Promise<{
    success: boolean;
    order: {
      id: string;
      orderNumber: string;
      currencyCode: PaymentCurrency;
      totalAmount: number;
    };
    receipt: {
      expiresAt: string;
      botUrl: string;
    };
  }>;
}

const currencies: {
  code: InvoiceCurrency;
  label: string;
  symbol: string;
  icon: string;
}[] = [
  { code: "TMN", label: "تومان", symbol: "تومان", icon: "ت" },
  { code: "USDT", label: "تتر", symbol: "USDT", icon: "₮" },
  { code: "GRAM", label: "گرام", symbol: "GRAM", icon: "◈" },
];

const paymentCurrencies: PaymentCurrency[] = ["TMN", "GRAM"];

function formatPrice(value: number, currency: InvoiceCurrency) {
  if (!Number.isFinite(value)) {
    return "ناموجود";
  }

  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: currency === "USDT" || currency === "GRAM" ? 4 : 0,
    minimumFractionDigits: 0,
  }).format(value);
}

function validateUsername(value: string) {
  const username = value.trim().replace(/^@+/, "");

  return (
    username.length >= 5 &&
    username.length <= 32 &&
    /^[a-zA-Z][a-zA-Z0-9_]*$/.test(username)
  );
}

export default function RegularGiftInvoice({
  gift,
  quantity,
  unitPriceStars,
  username: initialUsername,
  prices,
  onClose,
  onConfirm,
}: RegularGiftInvoiceProps) {
  const [username, setUsername] = useState(
    initialUsername.trim().replace(/^@+/, ""),
  );
  const [note, setNote] = useState("");
  const [currency, setCurrency] = useState<PaymentCurrency>("TMN");
  const [previewCurrency, setPreviewCurrency] =
    useState<InvoiceCurrency | null>(null);
  const [showUsernameError, setShowUsernameError] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [createdOrder, setCreatedOrder] = useState<{
    id: string;
    orderNumber: string;
    currencyCode: PaymentCurrency;
    totalAmount: number;
    receipt: {
      botUrl: string;
      expiresAt: string;
    };
  } | null>(null);

  const usernameValid = validateUsername(username);
  const selectedPrice = prices[currency];

  const totalStars = unitPriceStars * quantity;

  const canContinue =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    Number.isFinite(unitPriceStars) &&
    unitPriceStars > 0 &&
    usernameValid &&
    Number.isFinite(selectedPrice) &&
    selectedPrice > 0 &&
    Number.isFinite(prices.TMN) &&
    prices.TMN > 0 &&
    Number.isFinite(prices.GRAM) &&
    prices.GRAM > 0 &&
    Number.isFinite(prices.USDT) &&
    prices.USDT > 0;

  useEffect(() => {
    if (!previewCurrency) return;

    const timeout = window.setTimeout(() => {
      setPreviewCurrency(null);
    }, 16000);

    return () => window.clearTimeout(timeout);
  }, [previewCurrency]);

  const handleConfirm = async () => {
    setShowUsernameError(true);

    if (!canContinue || isSubmitting || createdOrder) return;

    const cleanUsername = username.trim().replace(/^@+/, "");

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const result = await onConfirm({
        username: cleanUsername,
        note: note.trim(),
        currency,
      });

      if (!result.success || !result.order || !result.receipt?.botUrl) {
        throw new Error("ثبت سفارش یا ساخت لینک رسید ناموفق بود.");
      }

      setCreatedOrder({
        ...result.order,
        receipt: result.receipt,
      });
    } catch (error) {
      console.error("[Original Net] Gift order error:", error);

      setSubmitError(
        error instanceof Error
          ? error.message
          : "ثبت سفارش ناموفق بود. دوباره تلاش کنید.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const date = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  const activePreview = currencies.find(
    (item) => item.code === previewCurrency,
  );

  const animationFile = gift.media.url
    ? gift.media.url.replace(/\.tgs$/i, "")
    : gift.id;

  return (
    <div className="stars-invoice-overlay" onClick={onClose}>
      <section
        className="stars-invoice regular-gift-invoice"
        role="dialog"
        aria-modal="true"
        aria-label={`فاکتور خرید ${gift.title}`}
        onClick={(event) => event.stopPropagation()}
        dir="rtl"
      >
        <div className="stars-invoice__frame">
          <div className="stars-invoice__content">
            <header className="stars-invoice__header">
              <div className="stars-invoice__eyebrow">
                ORIGINAL NET · MARKET
              </div>

              <h2>فاکتور خرید</h2>
              <p>TELEGRAM REGULAR GIFTS</p>

              <span className="stars-invoice__status">
                پیش‌فاکتور · در انتظار تأیید
              </span>
            </header>

            <div className="stars-invoice__scroll">
              <section className="stars-invoice__section">
                <div className="stars-invoice__section-title">
                  <span>۰۱</span>
                  <h3>مشخصات سفارش</h3>
                </div>

                <div className="stars-invoice__product">
                  <div className="stars-invoice__product-icon regular-gift-invoice__product-icon">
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
                        className="regular-gift-invoice__animation"
                      />
                    )}

                    {gift.media.type === "unavailable" && <span>🎁</span>}
                  </div>

                  <div className="stars-invoice__product-info">
                    <strong>{gift.title}</strong>
                    <span>Telegram Regular Gift</span>
                    <small>خرید گیفت معمولی تلگرام</small>
                  </div>

                  <div className="stars-invoice__quantity">
                    <small>تعداد</small>
                    <strong>{formatPrice(quantity, "TMN")}</strong>
                  </div>
                </div>

                <div className="stars-invoice__meta">
                  <span>قیمت هر گیفت</span>
                  <strong>{formatPrice(unitPriceStars, "TMN")} ⭐</strong>
                </div>

                <div className="stars-invoice__meta">
                  <span>تاریخ صدور پیش‌فاکتور</span>
                  <strong>{date}</strong>
                </div>

                <div className="stars-invoice__meta">
                  <span>شماره سفارش</span>
                  <strong className="is-pending">پس از ثبت سفارش</strong>
                </div>
              </section>

              <section className="stars-invoice__section stars-invoice__value-section">
                <div className="stars-invoice__section-title">
                  <span>۰۲</span>
                  <h3>ارزش سفارش</h3>
                </div>

                <div className="stars-invoice__price-list">
                  <div className="stars-invoice__price-row">
                    <div>
                      <strong>قیمت واحد</strong>
                      <small>هر گیفت</small>
                    </div>
                    <span className="stars-invoice__price-value">
                      {formatPrice(unitPriceStars, "TMN")} ⭐
                    </span>
                  </div>

                  <div className="stars-invoice__price-row">
                    <div>
                      <strong>تعداد</strong>
                      <small>گیفت</small>
                    </div>
                    <span className="stars-invoice__price-value">
                      {formatPrice(quantity, "TMN")}
                    </span>
                  </div>

                  <div className="stars-invoice__price-row is-selected">
                    <div>
                      <strong>مجموع استارز</strong>
                      <small>قیمت نهایی سفارش</small>
                    </div>
                    <span className="stars-invoice__price-value">
                      {formatPrice(totalStars, "TMN")} ⭐
                    </span>
                  </div>
                </div>

                <div className="stars-invoice__currency-preview">
                  <div className="stars-invoice__currency-icons">
                    {currencies.map((item) => (
                      <button
                        type="button"
                        key={item.code}
                        className={[
                          "stars-invoice__currency-icon",
                          previewCurrency === item.code ? "is-active" : "",
                        ].join(" ")}
                        onClick={() =>
                          setPreviewCurrency((current) =>
                            current === item.code ? null : item.code,
                          )
                        }
                        aria-label={`نمایش قیمت به ${item.label}`}
                        aria-expanded={previewCurrency === item.code}
                        title={`قیمت به ${item.label}`}
                      >
                        <span>{item.icon}</span>
                      </button>
                    ))}
                  </div>

                  {previewCurrency && activePreview && (
                    <div
                      key={previewCurrency}
                      className="stars-invoice__preview-card"
                      role="status"
                    >
                      <div className="stars-invoice__preview-heading">
                        <span className="stars-invoice__preview-icon">
                          {activePreview.icon}
                        </span>
                        <span>قیمت کل به {activePreview.label}</span>
                      </div>

                      <strong>
                        {formatPrice(prices[previewCurrency], previewCurrency)}
                        <small>{activePreview.symbol}</small>
                      </strong>
                    </div>
                  )}
                </div>

                <div className="stars-invoice__total">
                  <div className="stars-invoice__total-label">
                    <span>مبلغ قابل پرداخت</span>
                    <small>
                      {currency === "TMN"
                        ? "قیمت نهایی کل سفارش"
                        : "مبلغ GRAM و معادل تومانی"}
                    </small>
                  </div>

                  <div className="stars-invoice__total-values">
                    <strong>
                      {formatPrice(prices[currency], currency)}
                      <small>{currency === "TMN" ? "تومان" : "GRAM"}</small>
                    </strong>

                    {currency === "GRAM" && (
                      <span>{formatPrice(prices.TMN, "TMN")} تومان</span>
                    )}
                  </div>
                </div>
              </section>

              <section className="stars-invoice__section">
                <div className="stars-invoice__section-title">
                  <span>۰۳</span>
                  <h3>اطلاعات گیرنده</h3>
                </div>

                <label
                  className="stars-invoice__field-label"
                  htmlFor="regular-gift-invoice-username"
                >
                  نام کاربری تلگرام
                </label>

                <div className="stars-invoice__username">
                  <span>@</span>
                  <input
                    id="regular-gift-invoice-username"
                    type="text"
                    value={username}
                    maxLength={32}
                    placeholder="username"
                    dir="ltr"
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(event) => {
                      setUsername(event.target.value);
                      setShowUsernameError(false);
                    }}
                  />
                </div>

                {showUsernameError && !usernameValid && (
                  <p className="stars-invoice__error">
                    نام کاربری واردشده معتبر نیست.
                  </p>
                )}

                <label
                  className="stars-invoice__field-label"
                  htmlFor="regular-gift-invoice-note"
                >
                  توضیحات سفارش
                  <small>اختیاری</small>
                </label>

                <textarea
                  id="regular-gift-invoice-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="اگر توضیحی برای سفارش داری، اینجا بنویس..."
                />
              </section>

              <section className="stars-invoice__section">
                <div className="stars-invoice__section-title">
                  <span>۰۴</span>
                  <h3>روش پرداخت</h3>
                </div>

                <div className="stars-invoice__currency-grid">
                  {paymentCurrencies.map((code) => {
                    const item = currencies.find(
                      (currencyItem) => currencyItem.code === code,
                    )!;

                    return (
                      <button
                        type="button"
                        key={item.code}
                        className={[
                          "stars-invoice__currency",
                          currency === item.code ? "is-active" : "",
                        ].join(" ")}
                        onClick={() => setCurrency(code)}
                        aria-pressed={currency === item.code}
                      >
                        <strong>{item.code}</strong>
                        <small>{item.label}</small>
                      </button>
                    );
                  })}
                </div>

                <p className="stars-invoice__payment-hint">
                  اطلاعات پرداخت در پیام سفارش برای پشتیبانی ارسال می‌شود.
                </p>
              </section>
            </div>

            <footer className="stars-invoice__footer">
              {submitError && (
                <p className="stars-invoice__error" role="alert">
                  {submitError}
                </p>
              )}

              {createdOrder ? (
                <div className="stars-invoice__success">
                  <p>سفارش شما با موفقیت ثبت شد.</p>
                  <strong>شماره سفارش: {createdOrder.orderNumber}</strong>

                  <button
                    type="button"
                    className="stars-invoice__confirm"
                    onClick={() => openTelegramUrl(createdOrder.receipt.botUrl)}
                  >
                    <span>ارسال رسید پرداخت در تلگرام</span>
                    <span aria-hidden="true">←</span>
                  </button>

                  <small>
                    لینک رسید تا{" "}
                    {new Intl.DateTimeFormat("fa-IR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(createdOrder.receipt.expiresAt))}{" "}
                    معتبر است.
                  </small>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="stars-invoice__confirm"
                    disabled={!canContinue || isSubmitting}
                    onClick={handleConfirm}
                  >
                    <span>
                      {isSubmitting
                        ? "در حال ثبت سفارش..."
                        : "تأیید اطلاعات و ثبت سفارش"}
                    </span>
                    <span aria-hidden="true">←</span>
                  </button>

                  <button
                    type="button"
                    className="stars-invoice__cancel"
                    onClick={onClose}
                    disabled={isSubmitting}
                  >
                    بازگشت
                  </button>
                </>
              )}
            </footer>
          </div>
        </div>

        <button
          type="button"
          className="stars-invoice__close"
          onClick={onClose}
          aria-label="بستن فاکتور"
        >
          ×
        </button>
      </section>
    </div>
  );
}
