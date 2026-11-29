
import { useState } from "react";
import { Wallet, Gift, RotateCcw, Info, ChevronDown } from "lucide-react";

interface WalletBalanceProps {
  balance: number;
  giftBalance: number;
  refundBalance: number;
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-US").format(amount);

export default function WalletBalance({
  balance,
  giftBalance,
  refundBalance,
}: WalletBalanceProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <section className="wallet-balance">
      <div className="wallet-balance__heading">
        <div className="wallet-balance__label">
          <span className="wallet-balance__icon">
            <Wallet size={19} />
          </span>

          <div>
            <span className="wallet-balance__eyebrow">
              ORIGINAL NET
            </span>
            <h3>موجودی کیف پول</h3>
          </div>
        </div>

        <button
          className="wallet-icon-action"
          type="button"
          aria-label="اطلاعات موجودی"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((value) => !value)}
        >
          <Info size={17} />
        </button>
      </div>

      <div className="wallet-balance__amount">
        <strong className="technical-text">{formatPrice(balance)}</strong>
        <span>تومان</span>
      </div>

      <div className="wallet-balance__divider" />

      <div className="wallet-balance__split">
        <div className="wallet-balance__item">
          <span className="wallet-balance__item-icon wallet-balance__item-icon--gift">
            <Gift size={16} />
          </span>

          <div>
            <span className="wallet-balance__item-label">
              اعتبار هدیه
            </span>
            <strong>
  <span className="technical-text">{formatPrice(giftBalance)}</span>{" "}
  تومان
</strong>
          </div>
        </div>

        <div className="wallet-balance__item">
          <span className="wallet-balance__item-icon wallet-balance__item-icon--refund">
            <RotateCcw size={16} />
          </span>

          <div>
            <span className="wallet-balance__item-label">
              اعتبار بازگشتی
            </span>
            <strong>
  <span className="technical-text">{formatPrice(refundBalance)}</span>{" "}
  تومان
</strong>
          </div>
        </div>
      </div>

      <div
        className={`wallet-balance__details ${
          showDetails ? "is-open" : ""
        }`}
      >
        <p>
          موجودی کل از مجموع اعتبار هدیه و اعتبار بازگشتی تشکیل شده
          است. این اعتبار هنگام ثبت سفارش قابل استفاده خواهد بود.
        </p>
      </div>

      <button
        className="wallet-balance__more"
        type="button"
        aria-expanded={showDetails}
        onClick={() => setShowDetails((value) => !value)}
      >
        <span>{showDetails ? "بستن توضیحات" : "درباره موجودی"}</span>
        <ChevronDown
          size={15}
          className={showDetails ? "is-rotated" : ""}
        />
      </button>
    </section>
  );
}
