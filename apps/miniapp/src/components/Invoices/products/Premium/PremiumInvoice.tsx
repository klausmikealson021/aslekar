import { useState } from "react";
import "./PremiumInvoice.css";

import invoiceFrame from "../../../../../../../assets/images/home/FAKTOR/Gothic Molten Fortress Frame.png";

type InvoiceCurrency = "TMN" | "USDT" | "GRAM" | "XTR";

interface PremiumInvoiceProps {
  plan: {
    name: string;
    duration: string;
    days: string;
  };
  prices: {
    TMN: number | null;
    USDT: number | null;
    GRAM: number | null;
    XTR: number | null;
  };
  username: string;
  onClose: () => void;
  onConfirm: (data: {
    username: string;
    note: string;
    currency: InvoiceCurrency;
  }) => void;
}

const currencies: {
  code: InvoiceCurrency;
  label: string;
  symbol: string;
}[] = [
  { code: "TMN", label: "تومان", symbol: "تومان" },
  { code: "USDT", label: "تتر", symbol: "USDT" },
  { code: "GRAM", label: "گرام", symbol: "GRAM" },
  { code: "XTR", label: "استارز", symbol: "XTR" },
];

function formatPrice(value: number | null, currency: InvoiceCurrency) {
  if (value === null || !Number.isFinite(value)) {
    return "ناموجود";
  }

  const maximumFractionDigits =
    currency === "USDT" || currency === "GRAM" ? 4 : 0;

  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

function validateUsername(value: string) {
  const username = value.trim().replace(/^@/, "");

  if (username.length < 5 || username.length > 32) {
    return false;
  }

  return /^[a-zA-Z][a-zA-Z0-9_]*$/.test(username);
}

export default function PremiumInvoice({
  plan,
  prices,
  username: initialUsername,
  onClose,
  onConfirm,
}: PremiumInvoiceProps) {
  const [username, setUsername] = useState(
    initialUsername.startsWith("@")
      ? initialUsername.slice(1)
      : initialUsername,
  );

  const [note, setNote] = useState("");
  const [currency, setCurrency] = useState<InvoiceCurrency>("USDT");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showUsernameError, setShowUsernameError] = useState(false);

  const usernameValid = validateUsername(username);
  const selectedPrice = prices[currency];

  const canContinue =
    usernameValid &&
    acceptedTerms &&
    selectedPrice !== null &&
    selectedPrice > 0;

  const handleConfirm = () => {
    setShowUsernameError(true);

    if (!usernameValid || !acceptedTerms) return;
    if (selectedPrice === null || selectedPrice <= 0) return;

    onConfirm({
      username: username.trim().replace(/^@/, ""),
      note: note.trim(),
      currency,
    });
  };

  const date = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  return (
    <div className="premium-invoice-overlay" onClick={onClose}>
      <section
        className="premium-invoice"
        role="dialog"
        aria-modal="true"
        aria-label="فاکتور تلگرام پریمیوم"
        onClick={(event) => event.stopPropagation()}
        dir="rtl"
      >
        <div
          className="premium-invoice__frame"
          style={{
            backgroundImage: `url(${invoiceFrame})`,
            backgroundSize: "100% 100%",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="premium-invoice__content">
            <header className="premium-invoice__header">
              <div className="premium-invoice__eyebrow">
                ORIGINAL NET · MARKET
              </div>

              <h2>فاکتور خرید</h2>

              <p>TELEGRAM PREMIUM</p>

              <span className="premium-invoice__status">
                پیش‌فاکتور · در انتظار تأیید
              </span>
            </header>

            <div className="premium-invoice__scroll">
              <section className="premium-invoice__section">
                <div className="premium-invoice__section-title">
                  <span>۰۱</span>
                  <h3>مشخصات سفارش</h3>
                </div>

                <div className="premium-invoice__product">
                  <div className="premium-invoice__product-icon">
                    <span>★</span>
                  </div>

                  <div className="premium-invoice__product-info">
                    <strong>Telegram Premium</strong>
                    <span>{plan.name}</span>
                    <small>
                      {plan.duration} · {plan.days}
                    </small>
                  </div>

                  <div className="premium-invoice__quantity">
                    <small>تعداد</small>
                    <strong>۱</strong>
                  </div>
                </div>

                <div className="premium-invoice__meta">
                  <span>تاریخ صدور پیش‌فاکتور</span>
                  <strong>{date}</strong>
                </div>

                <div className="premium-invoice__meta">
                  <span>شماره سفارش</span>
                  <strong className="is-pending">پس از ثبت سفارش</strong>
                </div>
              </section>

              <section className="premium-invoice__section">
                <div className="premium-invoice__section-title">
                  <span>۰۲</span>
                  <h3>ارزش سفارش</h3>
                </div>

                <div className="premium-invoice__price-list">
                  {currencies.map((item) => (
                    <div
                      className={[
                        "premium-invoice__price-row",
                        currency === item.code ? "is-selected" : "",
                      ].join(" ")}
                      key={item.code}
                    >
                      <div>
                        <strong>{item.code}</strong>
                        <small>{item.label}</small>
                      </div>

                      <strong className="premium-invoice__price-value">
                        {formatPrice(prices[item.code], item.code)}
                        <small>{item.symbol}</small>
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="premium-invoice__total">
                  <span>مبلغ قابل پرداخت</span>
                  <strong>
                    {formatPrice(selectedPrice, currency)}
                    <small>{currency}</small>
                  </strong>
                </div>
              </section>

              <section className="premium-invoice__section">
                <div className="premium-invoice__section-title">
                  <span>۰۳</span>
                  <h3>اطلاعات گیرنده</h3>
                </div>

                <label
                  className="premium-invoice__field-label"
                  htmlFor="premium-invoice-username"
                >
                  نام کاربری تلگرام
                </label>

                <div className="premium-invoice__username">
                  <span>@</span>

                  <input
                    id="premium-invoice-username"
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
                  <p className="premium-invoice__error">
                    نام کاربری واردشده معتبر نیست.
                  </p>
                )}

                <label
                  className="premium-invoice__field-label"
                  htmlFor="premium-invoice-note"
                >
                  توضیحات سفارش
                  <small>اختیاری</small>
                </label>

                <textarea
                  id="premium-invoice-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="اگر توضیحی برای سفارش داری، اینجا بنویس..."
                />
              </section>

              <section className="premium-invoice__section">
                <div className="premium-invoice__section-title">
                  <span>۰۴</span>
                  <h3>روش پرداخت</h3>
                </div>

                <div className="premium-invoice__currency-grid">
                  {currencies.map((item) => (
                    <button
                      type="button"
                      key={item.code}
                      className={[
                        "premium-invoice__currency",
                        currency === item.code ? "is-active" : "",
                      ].join(" ")}
                      disabled={
                        prices[item.code] === null || prices[item.code] === 0
                      }
                      onClick={() => setCurrency(item.code)}
                      aria-pressed={currency === item.code}
                    >
                      <strong>{item.code}</strong>
                      <small>{item.label}</small>
                    </button>
                  ))}
                </div>

                <p className="premium-invoice__payment-hint">
                  روش و اطلاعات پرداخت پس از تأیید سفارش نمایش داده می‌شود.
                </p>
              </section>

              <section className="premium-invoice__terms">
                <label>
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) => setAcceptedTerms(event.target.checked)}
                  />

                  <span className="premium-invoice__checkbox" />

                  <span>
                    قوانین و مقررات خرید را مطالعه کرده‌ام و می‌پذیرم.
                  </span>
                </label>

                {!acceptedTerms && (
                  <small>برای ادامه، پذیرش قوانین الزامی است.</small>
                )}
              </section>
            </div>

            <footer className="premium-invoice__footer">
              <button
                type="button"
                className="premium-invoice__confirm"
                disabled={!canContinue}
                onClick={handleConfirm}
              >
                <span>تأیید اطلاعات و ادامه</span>
                <span aria-hidden="true">←</span>
              </button>

              <button
                type="button"
                className="premium-invoice__cancel"
                onClick={onClose}
              >
                بازگشت
              </button>
            </footer>
          </div>
        </div>

        <button
          type="button"
          className="premium-invoice__close"
          onClick={onClose}
          aria-label="بستن فاکتور"
        >
          ×
        </button>
      </section>
    </div>
  );
}
