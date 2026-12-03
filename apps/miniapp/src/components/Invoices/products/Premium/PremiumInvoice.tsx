import { openTelegramUrl } from "../../../../telegram/links";

import { useEffect, useState } from "react";
import "./PremiumInvoice.css";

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
  icon: string;
}[] = [
  { code: "TMN", label: "تومان", symbol: "تومان", icon: "ت" },
  { code: "USDT", label: "تتر", symbol: "USDT", icon: "₮" },
  { code: "GRAM", label: "گرام", symbol: "GRAM", icon: "◈" },
  { code: "XTR", label: "استارز", symbol: "XTR", icon: "★" },
];

const paymentCurrencies: InvoiceCurrency[] = ["TMN", "GRAM"];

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
  const [currency, setCurrency] = useState<InvoiceCurrency>("TMN");
  const [previewCurrency, setPreviewCurrency] =
    useState<InvoiceCurrency | null>(null);

  const [showUsernameError, setShowUsernameError] = useState(false);

  const usernameValid = validateUsername(username);
  const selectedPrice = prices[currency];
  const canContinue =
    usernameValid && selectedPrice !== null && selectedPrice > 0;

  // بستن خودکار کارت قیمت پس از ۱۶ ثانیه
  useEffect(() => {
    if (!previewCurrency) return;

    const timeout = window.setTimeout(() => {
      setPreviewCurrency(null);
    }, 16000);

    return () => window.clearTimeout(timeout);
  }, [previewCurrency]);

  const handlePreviewCurrency = (code: InvoiceCurrency) => {
    setPreviewCurrency((current) => (current === code ? null : code));
  };

  const handleConfirm = () => {
    setShowUsernameError(true);

    if (!usernameValid) return;
    if (selectedPrice === null || selectedPrice <= 0) return;

    const cleanUsername = username.trim().replace(/^@/, "");

    const formatAmount = (value: number, digits = 0) =>
      new Intl.NumberFormat("fa-IR", {
        maximumFractionDigits: digits,
        minimumFractionDigits: 0,
      }).format(value);

    const trackingCode = `ON-${Date.now().toString(36).toUpperCase()}`;

    const lines = [
      "🧾 سفارش خرید Telegram Premium",
      "",
      `👤 گیرنده: @${cleanUsername}`,
      `📦 پلن: ${plan.name}`,
      `🔖 کد پیگیری: ${trackingCode}`,
    ];

    if (currency === "TMN") {
      lines.push(
        "",
        `💰 مبلغ قابل پرداخت: ${formatAmount(prices.TMN!)} تومان`,
        "",
        "💳 اطلاعات پرداخت",
        "شماره کارت:",
        "6219861938954152",
        "به نام: یزدانی",
      );
    }

    if (currency === "GRAM") {
      lines.push(
        "",
        `💎 مبلغ قابل پرداخت: ${formatAmount(prices.GRAM!, 4)} GRAM`,
        `💰 معادل تومانی: ${formatAmount(prices.TMN!)} تومان`,
        "",
        "💳 آدرس کیف پول:",
        "UQCk6feDocVWU3VY0UT0GjpJKHMdvBtC8YfgCGVyDHIXz0Pa",
      );
    }

    if (note.trim()) {
      lines.push("", `📝 توضیحات: ${note.trim()}`);
    }

    lines.push(
      "",
      "📩 پس از واریز، تصویر رسید پرداخت را همین‌جا ارسال کنید تا سفارش بررسی و تأیید شود.",
      "",
      "🌐 شبکه اصلی: https://t.me/ORGNETCO",
    );

    onConfirm({
      username: cleanUsername,
      note: note.trim(),
      currency,
    });

    openTelegramUrl(
      `https://t.me/CHETBE?text=${encodeURIComponent(lines.join("\n"))}`,
    );
  };

  const date = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  const activePreview = currencies.find(
    (item) => item.code === previewCurrency,
  );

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
        <div className="premium-invoice__frame">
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
              {/* مشخصات سفارش */}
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

              {/* ارزش سفارش */}
              <section className="premium-invoice__section premium-invoice__value-section">
                <div className="premium-invoice__section-title">
                  <span>۰۲</span>
                  <h3>ارزش سفارش</h3>
                </div>

                <div className="premium-invoice__currency-preview">
                  <div className="premium-invoice__currency-icons">
                    {currencies.map((item) => (
                      <button
                        type="button"
                        key={item.code}
                        className={[
                          "premium-invoice__currency-icon",
                          previewCurrency === item.code ? "is-active" : "",
                        ].join(" ")}
                        onClick={() => handlePreviewCurrency(item.code)}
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
                      className="premium-invoice__preview-card"
                      role="status"
                    >
                      <div className="premium-invoice__preview-heading">
                        <span className="premium-invoice__preview-icon">
                          {activePreview.icon}
                        </span>

                        <span>قیمت به {activePreview.label}</span>
                      </div>

                      <strong>
                        {formatPrice(prices[previewCurrency], previewCurrency)}
                        <small>{activePreview.symbol}</small>
                      </strong>
                    </div>
                  )}
                </div>

                <div className="premium-invoice__total">
                  <div className="premium-invoice__total-label">
                    <span>مبلغ قابل پرداخت</span>
                    <small>قیمت نهایی سفارش</small>
                  </div>

                  <strong>
                    {formatPrice(prices.TMN, "TMN")}
                    <small>تومان</small>
                  </strong>
                </div>
              </section>

              {/* اطلاعات گیرنده */}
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

              {/* روش پرداخت */}
              <section className="premium-invoice__section">
                <div className="premium-invoice__section-title">
                  <span>۰۴</span>
                  <h3>روش پرداخت</h3>
                </div>

                <div className="premium-invoice__currency-grid">
                  {currencies.map((item) => {
                    const isAvailable = paymentCurrencies.includes(item.code);

                    return (
                      <button
                        type="button"
                        key={item.code}
                        className={[
                          "premium-invoice__currency",
                          currency === item.code ? "is-active" : "",
                          !isAvailable ? "is-coming-soon" : "",
                        ].join(" ")}
                        disabled={!isAvailable}
                        onClick={() => setCurrency(item.code)}
                        aria-pressed={currency === item.code}
                      >
                        <strong>{item.code}</strong>
                        <small>{item.label}</small>

                        {!isAvailable && (
                          <span className="premium-invoice__coming-soon">
                            به‌زودی
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="premium-invoice__payment-hint">
                  روش و اطلاعات پرداخت پس از تأیید سفارش نمایش داده می‌شود.
                </p>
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
