import StarsInvoice from "../../../../../../components/Invoices/products/Stars/StarsInvoice";

import {
  createOrder,
  createReceiptLink,
} from "../../../../../../telegram/orders";

import { useEffect, useRef, useState } from "react";
import "./StarsPopup.css";

interface StarsPopupProps {
  sessionId: string | null;
  onClose: () => void;
}

type Currency = "usd" | "ton";

interface StarsOrderResponse {
  success: boolean;
  order: {
    quantity: number;
    total: {
      tmn: number;
      usdt: number;
      gram: number;
    };
    unit: {
      tmn: number;
      usdt: number;
      gram: number;
    };
  };
}

interface StarsPrice {
  tmn: number;
  usdt: number;
  gram: number;
}

const API_BASE_URL =
  "https://original-net-api-production.mute-king-746a.workers.dev";

const MIN_STARS = 100;
const MAX_STARS = 10_000_000;

const STAR_PACKAGES = [
  100, 250, 500, 750, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000,
  6000, 7000, 8000, 9000, 10000, 12000, 15000, 20000, 25000, 30000, 40000,
  50000, 60000, 70000, 80000, 90000, 100000,
];

function CurrencyGlyph({ currency }: { currency: Currency }) {
  const paths: Record<Currency, string> = {
    usd: "M12 3v18 M17 7c-1-3-10-3-10 1s10 3 10 7-9 5-10 1",
    ton: "M4 8l4-5h8l4 5-8 13z M4 8h16 M8 3l4 18 4-18",
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={paths[currency]} />
    </svg>
  );
}

function formatPrice(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
  }).format(value);
}

function getUsernameError(value: string) {
  const username = value.startsWith("@") ? value.slice(1) : value;

  if (!username) {
    return "لطفاً نام کاربری تلگرام را وارد کنید.";
  }

  if (username.length < 5) {
    return "نام کاربری باید حداقل ۵ کاراکتر داشته باشد.";
  }

  if (username.length > 32) {
    return "نام کاربری نمی‌تواند بیشتر از ۳۲ کاراکتر باشد.";
  }

  if (!/^[a-zA-Z]/.test(username)) {
    return "نام کاربری باید با یک حرف انگلیسی شروع شود.";
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return "فقط حروف انگلیسی، عدد و آندرلاین (_) مجاز است.";
  }

  return "";
}

export default function StarsPopup({ sessionId, onClose }: StarsPopupProps) {
  const orderIdempotencyKey = useRef<string | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [starsAmount, setStarsAmount] = useState("100");
  const [showAllPackages, setShowAllPackages] = useState(false);
  const [activeCurrency, setActiveCurrency] = useState<Currency | null>(null);
  const [animatedPackage, setAnimatedPackage] = useState<number | null>(null);
  const [animationKey, setAnimationKey] = useState(0);

  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameHelpOpen, setUsernameHelpOpen] = useState(false);

  const usernameError = getUsernameError(username);
  const showUsernameError = usernameTouched && !!usernameError;

  const [starsPrice, setStarsPrice] = useState<StarsPrice | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [priceError, setPriceError] = useState("");

  const numericAmount = starsAmount.trim() === "" ? NaN : Number(starsAmount);

  const isValidAmount =
    Number.isInteger(numericAmount) &&
    numericAmount >= MIN_STARS &&
    numericAmount <= MAX_STARS;

  // دریافت قیمت سفارش از API با تغییر تعداد Stars
  useEffect(() => {
    if (!isValidAmount) {
      setStarsPrice(null);
      setPriceLoading(false);
      setPriceError("");
      return;
    }

    const controller = new AbortController();

    setPriceLoading(true);
    setPriceError("");

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/pricing/stars/order?quantity=${numericAmount}`,
          {
            method: "GET",
            signal: controller.signal,
          },
        );

        const result = (await response.json()) as StarsOrderResponse;

        if (!response.ok || !result.success || !result.order?.total) {
          throw new Error("Stars pricing API request failed.");
        }

        const total = result.order.total;

        if (
          !Number.isFinite(total.tmn) ||
          !Number.isFinite(total.usdt) ||
          !Number.isFinite(total.gram)
        ) {
          throw new Error("Invalid Stars pricing response.");
        }

        setStarsPrice({
          tmn: total.tmn,
          usdt: total.usdt,
          gram: total.gram,
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Stars pricing API error:", error);

        setStarsPrice(null);
        setPriceError("دریافت قیمت ناموفق بود. دوباره تلاش کنید.");
      } finally {
        if (!controller.signal.aborted) {
          setPriceLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [numericAmount, isValidAmount]);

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

    const nextAmount = Math.min(
      MAX_STARS,
      Math.max(MIN_STARS, currentAmount + step),
    );

    setStarsAmount(String(nextAmount));
  };

  const getActiveCurrencyPrice = () => {
    if (!starsPrice || !activeCurrency) {
      return "";
    }

    if (activeCurrency === "usd") {
      return `${formatPrice(starsPrice.usdt, 4)} USDT`;
    }

    return `${formatPrice(starsPrice.gram, 4)} GRAM`;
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
            {STAR_PACKAGES.slice(
              0,
              showAllPackages ? STAR_PACKAGES.length : 6,
            ).map((amount) => (
              <button
                type="button"
                className="stars-package"
                key={amount}
                onClick={() => {
                  setStarsAmount(String(amount));
                  setAnimatedPackage(amount);
                  setAnimationKey((prev) => prev + 1);
                }}
              >
                <span
                  key={`${amount}-${animatedPackage === amount ? animationKey : 0}`}
                  className={`stars-package__icon-wrap ${
                    animatedPackage === amount ? "is-animating" : ""
                  }`}
                >
                  <img
                    src="/images/home/icon o logo/stars-icon.png"
                    alt=""
                    className="stars-package__icon"
                  />
                </span>

                <strong>{amount.toLocaleString("en-US")}</strong>
                <small>STARS</small>
              </button>
            ))}
          </div>

          <button
            className="stars-popup__more"
            type="button"
            onClick={() => setShowAllPackages((prev) => !prev)}
          >
            {showAllPackages ? "نمایش بسته‌های کمتر" : "نمایش بسته‌های بیشتر"}
            <span>{showAllPackages ? "⌃" : "⌄"}</span>
          </button>

          <div className="stars-popup__username">
            <h3>نام کاربری مقصد</h3>

            <div
              className={[
                "stars-popup__username-input-wrap",
                showUsernameError ? "has-error" : "",
              ].join(" ")}
            >
              <button
                type="button"
                className="stars-popup__at-icon"
                aria-label="راهنمای نام کاربری"
                aria-expanded={usernameHelpOpen}
                aria-controls="stars-username-help"
                onClick={() => setUsernameHelpOpen((open) => !open)}
              >
                @
              </button>

              <input
                type="text"
                className={[
                  "stars-popup__input-placeholder",
                  showUsernameError ? "is-invalid" : "",
                ].join(" ")}
                placeholder="@username"
                value={username}
                maxLength={33}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setUsernameTouched(true);
                }}
                onBlur={() => setUsernameTouched(true)}
                aria-label="نام کاربری تلگرام مقصد"
                aria-invalid={showUsernameError}
                autoComplete="off"
                spellCheck={false}
                dir="ltr"
              />

              {usernameHelpOpen && (
                <div
                  className="stars-popup__help-panel"
                  id="stars-username-help"
                  role="dialog"
                  aria-label="راهنمای قوانین نام کاربری"
                  dir="rtl"
                >
                  <div className="stars-popup__help-header">
                    <span className="stars-popup__help-title">
                      راهنمای نام کاربری
                    </span>

                    <button
                      type="button"
                      className="stars-popup__help-close"
                      aria-label="بستن راهنما"
                      onClick={() => setUsernameHelpOpen(false)}
                    >
                      ×
                    </button>
                  </div>

                  <p className="stars-popup__help-intro">
                    برای ثبت درست نام کاربری، این چند نکته رو رعایت کن:
                  </p>

                  <ul className="stars-popup__help-list">
                    <li>نام کاربری باید با یک حرف انگلیسی شروع بشه.</li>
                    <li>حداقل ۵ و حداکثر ۳۲ کاراکتر داشته باشه.</li>
                    <li>فقط حروف انگلیسی، عدد و آندرلاین (_) مجازه.</li>
                    <li>علامت @ رو می‌تونی وارد کنی یا ننویسی.</li>
                  </ul>

                  <div className="stars-popup__help-example">
                    <span>نمونه درست:</span>
                    <strong dir="ltr">@original_net</strong>
                  </div>
                </div>
              )}
            </div>

            <p>نام کاربری تلگرام خود را بدون اشتباه وارد کنید.</p>

            {showUsernameError && (
              <p className="stars-popup__username-error" role="alert">
                {usernameError}
              </p>
            )}
          </div>

          <div className="stars-popup__price">
            <span className="stars-popup__price-label">مبلغ قابل پرداخت</span>

            <strong className="stars-popup__price-toman" aria-live="polite">
              {!isValidAmount
                ? "تعداد استارز معتبر نیست"
                : priceLoading
                  ? "در حال محاسبه قیمت..."
                  : priceError
                    ? "محاسبه قیمت ناموفق بود"
                    : starsPrice
                      ? `${formatPrice(starsPrice.tmn, 0)} تومان`
                      : "در انتظار دریافت قیمت"}
            </strong>

            <div className="stars-popup__price-currencies">
              {(["usd", "ton"] as Currency[]).map((currency) => (
                <button
                  type="button"
                  key={currency}
                  className={[
                    "stars-currency",
                    `stars-currency--${currency}`,
                    activeCurrency === currency ? "is-active" : "",
                  ].join(" ")}
                  onClick={() =>
                    setActiveCurrency(
                      activeCurrency === currency ? null : currency,
                    )
                  }
                  aria-pressed={activeCurrency === currency}
                >
                  <span className="stars-currency__icon">
                    <CurrencyGlyph currency={currency} />
                  </span>
                  <span>{currency === "usd" ? "USDT" : "GRAM"}</span>
                </button>
              ))}
            </div>

            {activeCurrency && (
              <div
                key={activeCurrency}
                className="stars-popup__price-reveal"
                aria-live="polite"
              >
                <span>{activeCurrency === "usd" ? "USDT" : "GRAM"}</span>

                <strong>
                  {!isValidAmount
                    ? "تعداد استارز معتبر نیست"
                    : priceLoading
                      ? "در حال محاسبه..."
                      : priceError
                        ? "دریافت قیمت ناموفق بود"
                        : starsPrice
                          ? getActiveCurrencyPrice()
                          : "در انتظار دریافت قیمت"}
                </strong>
              </div>
            )}
          </div>

          <div className="stars-purchase">
            <button
              type="button"
              className="stars-purchase__button"
              aria-label="ثبت نهایی و خرید"
              disabled={
                !isValidAmount || !starsPrice || priceLoading || !!priceError
              }
              onClick={() => {
                setUsernameTouched(true);

                if (usernameError) return;

                setInvoiceOpen(true);
              }}
            >
              <span className="stars-purchase__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21 8H6" />
                  <path d="M10 20h.01M18 20h.01" />
                  <path d="m10 11 2 2 4-4" />
                </svg>
              </span>

              <span className="stars-purchase__content">
                <strong>ثبت نهایی و خرید</strong>
                <small>آماده‌ای وارد مرحله ثبت سفارش بشی؟</small>
              </span>

              <span className="stars-purchase__arrow" aria-hidden="true">
                ←
              </span>
            </button>
          </div>
        </div>
      </section>

      {invoiceOpen && starsPrice && (
        <StarsInvoice
          quantity={numericAmount}
          prices={{
            TMN: starsPrice.tmn,
            USDT: starsPrice.usdt,
            GRAM: starsPrice.gram,
          }}
          username={username}
          onClose={() => setInvoiceOpen(false)}
          onConfirm={async (data) => {
            if (!sessionId) {
              throw new Error(
                "نشست کاربر معتبر نیست. دوباره وارد Mini App شوید.",
              );
            }

            if (data.currency !== "TMN" && data.currency !== "GRAM") {
              throw new Error("روش پرداخت انتخاب‌شده پشتیبانی نمی‌شود.");
            }

            if (!orderIdempotencyKey.current) {
              orderIdempotencyKey.current = crypto.randomUUID();
            }

            const orderResult = await createOrder(sessionId, {
              idempotencyKey: orderIdempotencyKey.current,
              currencyCode: data.currency,
              customerNote: data.note,
              items: [
                {
                  productType: "telegram_stars",
                  quantity: numericAmount,
                  recipientUsername: data.username,
                },
              ],
            });

            if (!orderResult.order?.id) {
              throw new Error("شناسه سفارش دریافت نشد.");
            }

            const receiptResult = await createReceiptLink(
              sessionId,
              orderResult.order.id,
            );

            if (!receiptResult.receipt?.botUrl) {
              throw new Error("ساخت لینک ارسال رسید ناموفق بود.");
            }

            return {
              success: true,
              order: {
                id: orderResult.order.id,
                orderNumber: orderResult.order.orderNumber,
                currencyCode: orderResult.order.currencyCode,
                totalAmount: orderResult.order.totalAmount,
              },
              receipt: receiptResult.receipt,
            };
          }}
        />
      )}
    </div>
  );
}
