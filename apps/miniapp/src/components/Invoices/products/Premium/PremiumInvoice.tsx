import { useEffect, useState } from "react";
import "./PremiumInvoice.css";

import { openTelegramUrl } from "../../../../telegram/links";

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
  }) => Promise<{
    success: boolean;
    order?: {
      id: string;
      orderNumber: string;
      currencyCode: "TMN" | "GRAM";
      totalAmount: number;
    };
    receipt?: {
      botUrl: string;
      expiresAt: string;
    };
    message?: string;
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<{
    id: string;
    orderNumber: string;
    currencyCode: "TMN" | "GRAM";
    totalAmount: number;
    receipt: {
      botUrl: string;
      expiresAt: string;
    };
  } | null>(null);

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

  const handleConfirm = async () => {
    setShowUsernameError(true);
    setSubmitError("");

    if (!usernameValid) return;
    if (selectedPrice === null || selectedPrice <= 0) return;
    if (isSubmitting || createdOrder) return;

    const cleanUsername = username.trim().replace(/^@/, "");

    try {
      setIsSubmitting(true);

      const result = await onConfirm({
        username: cleanUsername,
        note: note.trim(),
        currency,
      });

      if (!result.success || !result.order || !result.receipt?.botUrl) {
        throw new Error(
          result.message || "ثبت سفارش یا دریافت لینک ارسال رسید ناموفق بود.",
        );
      }

      setCreatedOrder({
        ...result.order,
        receipt: result.receipt,
      });
    } catch (error) {
      console.error("[Original Net] Order creation error:", error);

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
                  <strong className="is-pending">
                    {createdOrder?.orderNumber ?? "پس از ثبت سفارش"}
                  </strong>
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
                    {createdOrder
                      ? formatPrice(
                          createdOrder.currencyCode === "GRAM"
                            ? createdOrder.totalAmount / 10000
                            : createdOrder.totalAmount,
                          createdOrder.currencyCode,
                        )
                      : formatPrice(prices.TMN, "TMN")}
                    <small>
                      {createdOrder ? createdOrder.currencyCode : "تومان"}
                    </small>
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
                    disabled={isSubmitting || !!createdOrder}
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
                  disabled={isSubmitting || !!createdOrder}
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
                        disabled={
                          !isAvailable || isSubmitting || !!createdOrder
                        }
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
                disabled={!canContinue || isSubmitting || !!createdOrder}
                onClick={handleConfirm}
              >
                <span>
                  {isSubmitting
                    ? "در حال ثبت سفارش..."
                    : createdOrder
                      ? "سفارش با موفقیت ثبت شد"
                      : "تأیید اطلاعات و ثبت سفارش"}
                </span>

                <span aria-hidden="true">
                  {isSubmitting ? "..." : createdOrder ? "✓" : "←"}
                </span>
              </button>

              {submitError && (
                <p className="premium-invoice__error" role="alert">
                  {submitError}
                </p>
              )}

              {createdOrder && (
                <div className="premium-invoice__order-success" role="status">
                  <strong>سفارش شما ثبت شد.</strong>

                  <p>شماره سفارش: {createdOrder.orderNumber}</p>

                  <p>مبلغ نهایی از سرور دریافت و ثبت شده است.</p>

                  <button
                    type="button"
                    className="premium-invoice__confirm"
                    onClick={() => openTelegramUrl(createdOrder.receipt.botUrl)}
                  >
                    <span>ارسال رسید در ربات تلگرام</span>
                    <span aria-hidden="true">←</span>
                  </button>

                  <p>
                    لینک ارسال رسید تا{" "}
                    {new Intl.DateTimeFormat("fa-IR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(createdOrder.receipt.expiresAt))}{" "}
                    معتبر است.
                  </p>
                </div>
              )}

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
