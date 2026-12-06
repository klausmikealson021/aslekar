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

import {
  createOrder,
  createReceiptLink,
} from "../../../../../../telegram/orders";

import GiftAnimation from "../../../../../../components/GiftAnimation";
import RegularGiftInvoice from "../../../../../../components/Invoices/products/RegularGift/RegularGiftInvoice";
import { API_BASE_URL } from "../../../../../../telegram/auth";

import type { RegularGift } from "../GiftCard/GiftCard";

import "./GiftOrderModal.css";

type GiftOrderModalProps = {
  gift: RegularGift;
  sessionId: string | null;
  onClose: () => void;
};

type StarsReferenceResponse = {
  success: boolean;
  reference: {
    perStar: {
      tmn: number;
      usdt: number;
      gram: number;
    };
  };
  ratesUpdatedAt: {
    usdtTmn: string | null;
    gramUsdt: string | null;
  };
};

type ExchangeCurrency = "TMN" | "USDT" | "GRAM";

function getUsernameError(value: string): string {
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

export default function GiftOrderModal({
  gift,
  sessionId,
  onClose,
}: GiftOrderModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameHelpOpen, setUsernameHelpOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // بستن خودکار راهنمای یوزرنیم پس از ۱۰ ثانیه
  useEffect(() => {
    if (!usernameHelpOpen) return;

    const timeout = window.setTimeout(() => {
      setUsernameHelpOpen(false);
    }, 10000);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [usernameHelpOpen]);

  const usernameError = getUsernameError(username);
  const showUsernameError = usernameTouched && !!usernameError;

  const [starsReference, setStarsReference] =
    useState<StarsReferenceResponse | null>(null);

  const [exchangeCurrency, setExchangeCurrency] =
    useState<ExchangeCurrency>("TMN");

  const [exchangeLoading, setExchangeLoading] = useState(true);
  const [exchangeError, setExchangeError] = useState(false);

  // قیمت اصلی و سود فروشگاه
  const profitStars = gift.profitStars ?? 0;

  const totalUnitPrice =
    gift.sellPriceStars ?? gift.telegramStarsPrice + profitStars;

  const totalPrice = totalUnitPrice * quantity;

  // دریافت نرخ مرجع قیمت هر Star از API
  useEffect(() => {
    let isActive = true;

    const fetchStarsReference = async () => {
      try {
        setExchangeLoading(true);
        setExchangeError(false);

        const response = await fetch(`${API_BASE_URL}/api/pricing/stars`);

        if (!response.ok) {
          throw new Error("Stars reference request failed");
        }

        const result = (await response.json()) as StarsReferenceResponse;

        if (
          !result.success ||
          !result.reference?.perStar ||
          !Number.isFinite(result.reference.perStar.tmn) ||
          !Number.isFinite(result.reference.perStar.usdt) ||
          !Number.isFinite(result.reference.perStar.gram)
        ) {
          throw new Error("Invalid Stars reference data");
        }

        if (isActive) {
          setStarsReference(result);
        }
      } catch (error) {
        console.error("Stars reference error:", error);

        if (isActive) {
          setExchangeError(true);
        }
      } finally {
        if (isActive) {
          setExchangeLoading(false);
        }
      }
    };

    fetchStarsReference();

    return () => {
      isActive = false;
    };
  }, []);

  // فایل انیمیشن گیفت
  const animationFile = gift.media.url
    ? gift.media.url.replace(/\.tgs$/i, "")
    : gift.id;

  // محاسبه قیمت معادل هر گیفت
  const exchangePrices = starsReference
    ? {
        TMN: totalUnitPrice * starsReference.reference.perStar.tmn,
        USDT: totalUnitPrice * starsReference.reference.perStar.usdt,
        GRAM: totalUnitPrice * starsReference.reference.perStar.gram,
      }
    : null;

  const invoicePrices = exchangePrices
    ? {
        TMN: exchangePrices.TMN * quantity,
        USDT: exchangePrices.USDT * quantity,
        GRAM: exchangePrices.GRAM * quantity,
      }
    : null;

  // مقدار ارز انتخاب‌شده
  const exchangeValue = exchangePrices
    ? exchangeCurrency === "TMN"
      ? Math.round(exchangePrices.TMN).toLocaleString("en-US")
      : exchangePrices[exchangeCurrency].toFixed(4)
    : null;

  // محاسبه زمان آخرین به‌روزرسانی نرخ‌ها
  const rateTimestamps = [
    starsReference?.ratesUpdatedAt.usdtTmn,
    starsReference?.ratesUpdatedAt.gramUsdt,
  ]
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value));

  const ratesUpdatedAt =
    rateTimestamps.length === 2 ? new Date(Math.min(...rateTimestamps)) : null;

  const formattedRatesUpdatedAt = ratesUpdatedAt
    ? ratesUpdatedAt.toLocaleString("fa-IR")
    : null;

  // بستن مودال با Escape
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

  // افزایش تعداد گیفت
  const increaseQuantity = () => {
    setQuantity((current) => current + 1);
  };

  // کاهش تعداد گیفت
  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const selectMyAccount = () => {
    // بعداً به اطلاعات حساب تلگرام کاربر متصل می‌شود.
    // فعلاً این گزینه آماده اتصال است.
  };

  const handleContinue = () => {
    setUsernameTouched(true);

    if (usernameError) {
      return;
    }

    if (exchangeLoading || !invoicePrices) {
      window.alert(
        "نرخ ارز هنوز دریافت نشده است. لطفاً چند لحظه صبر کنید و دوباره تلاش کنید.",
      );
      return;
    }

    if (exchangeError) {
      window.alert(
        "دریافت نرخ ارز ناموفق بود. فعلاً امکان صدور فاکتور وجود ندارد.",
      );
      return;
    }

    if (
      !Number.isFinite(totalUnitPrice) ||
      totalUnitPrice <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      window.alert("اطلاعات قیمت یا تعداد گیفت معتبر نیست.");
      return;
    }

    setIsInvoiceOpen(true);
  };

  if (isInvoiceOpen && invoicePrices) {
    return (
      <RegularGiftInvoice
        gift={gift}
        quantity={quantity}
        unitPriceStars={totalUnitPrice}
        username={username}
        prices={invoicePrices}
        onClose={() => setIsInvoiceOpen(false)}
        onConfirm={async (data) => {
          if (!sessionId) {
            throw new Error(
              "نشست کاربر معتبر نیست. دوباره وارد Mini App شوید.",
            );
          }

          const orderResult = await createOrder(sessionId, {
            idempotencyKey: crypto.randomUUID(),
            currencyCode: data.currency,
            customerNote: data.note,
            items: [
              {
                productType: "ordinary_gift",
                productRefId: gift.id,
                quantity,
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

          return {
            success: true,
            order: {
              id: orderResult.order.id,
              orderNumber: orderResult.order.orderNumber,
              currencyCode: orderResult.order.currencyCode,
              totalAmount: orderResult.order.totalAmount,
            },
            receipt: receiptResult.receipt!,
          };
        }}
      />
    );
  }

  return (
    <div className="gift-order-modal__overlay" onClick={onClose}>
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
                <video src={gift.media.url} autoPlay muted loop playsInline />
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
              <strong>{profitStars.toLocaleString("en-US")} ⭐</strong>
            </div>

            <div className="gift-order-modal__price-row gift-order-modal__price-row--total">
              <span>قیمت نهایی هر گیفت</span>
              <strong>{totalUnitPrice.toLocaleString("en-US")} ⭐</strong>
            </div>

            <div className="gift-order-modal__exchange">
              {exchangeLoading ? (
                <span>در حال دریافت نرخ ارز...</span>
              ) : exchangeError || !exchangePrices ? (
                <span>دریافت نرخ ارز ناموفق بود</span>
              ) : (
                <>
                  <span>
                    {exchangeValue}{" "}
                    {exchangeCurrency === "TMN" ? "تومان" : exchangeCurrency}
                  </span>

                  <div className="gift-order-modal__exchange-options">
                    <button
                      type="button"
                      onClick={() => setExchangeCurrency("TMN")}
                      aria-pressed={exchangeCurrency === "TMN"}
                    >
                      TMN
                    </button>

                    <button
                      type="button"
                      onClick={() => setExchangeCurrency("USDT")}
                      aria-pressed={exchangeCurrency === "USDT"}
                    >
                      USDT
                    </button>

                    <button
                      type="button"
                      onClick={() => setExchangeCurrency("GRAM")}
                      aria-pressed={exchangeCurrency === "GRAM"}
                    >
                      GRAM
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                className="gift-order-modal__update"
                title={
                  formattedRatesUpdatedAt
                    ? `آخرین به‌روزرسانی: ${formattedRatesUpdatedAt}`
                    : "زمان به‌روزرسانی نامشخص"
                }
              >
                <Clock3 size={15} />
              </button>
            </div>
          </div>

          <div className="gift-order-modal__divider" />

          <div className="gift-order-modal__recipient">
            <label htmlFor="gift-recipient">یوزرنیم گیرنده</label>

            <div
              className={[
                "gift-order-modal__username-input-wrap",
                showUsernameError ? "has-error" : "",
              ].join(" ")}
            >
              <button
                type="button"
                className="gift-order-modal__at-icon"
                aria-label="راهنمای نام کاربری"
                aria-expanded={usernameHelpOpen}
                aria-controls="gift-username-help"
                onClick={() => setUsernameHelpOpen((open) => !open)}
              >
                @
              </button>

              <input
                id="gift-recipient"
                type="text"
                className={[
                  "gift-order-modal__username-input",
                  showUsernameError ? "is-invalid" : "",
                ].join(" ")}
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setUsernameTouched(true);
                }}
                onBlur={() => setUsernameTouched(true)}
                placeholder="@username"
                maxLength={33}
                dir="ltr"
                autoComplete="off"
                spellCheck={false}
                aria-label="نام کاربری تلگرام گیرنده"
                aria-invalid={showUsernameError}
              />

              {usernameHelpOpen && (
                <div
                  className="gift-order-modal__help-panel"
                  id="gift-username-help"
                  role="dialog"
                  aria-label="راهنمای قوانین نام کاربری"
                  dir="rtl"
                >
                  <div className="gift-order-modal__help-header">
                    <span className="gift-order-modal__help-title">
                      راهنمای نام کاربری
                    </span>

                    <button
                      type="button"
                      className="gift-order-modal__help-close"
                      aria-label="بستن راهنما"
                      onClick={(event) => {
                        event.stopPropagation();
                        setUsernameHelpOpen(false);
                      }}
                    >
                      ×
                    </button>
                  </div>

                  <p className="gift-order-modal__help-intro">
                    برای ثبت درست نام کاربری، این چند نکته رو رعایت کن:
                  </p>

                  <ul className="gift-order-modal__help-list">
                    <li>نام کاربری باید با یک حرف انگلیسی شروع بشه.</li>
                    <li>حداقل ۵ و حداکثر ۳۲ کاراکتر داشته باشه.</li>
                    <li>فقط حروف انگلیسی، عدد و آندرلاین (_) مجازه.</li>
                    <li>علامت @ رو می‌تونی وارد کنی یا ننویسی.</li>
                  </ul>

                  <div className="gift-order-modal__help-example">
                    <span>نمونه درست:</span>
                    <strong dir="ltr">@original_net</strong>
                  </div>
                </div>
              )}
            </div>

            <p className="gift-order-modal__username-hint">
              نام کاربری تلگرام گیرنده را بدون اشتباه وارد کنید.
            </p>

            {showUsernameError && (
              <p className="gift-order-modal__username-error" role="alert">
                {usernameError}
              </p>
            )}

            {/* این دکمه باید بدون هیچ تغییری باقی بماند */}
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
            <strong>{totalPrice.toLocaleString("en-US")} ⭐</strong>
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
