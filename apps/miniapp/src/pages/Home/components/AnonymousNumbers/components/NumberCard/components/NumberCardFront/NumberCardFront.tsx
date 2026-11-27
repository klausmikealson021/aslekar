
import type { AnonymousNumber } from "../../../../types/anonymousNumber.types";

interface NumberCardFrontProps {
  number: AnonymousNumber;
  onShowDetails: () => void;
}

const statusLabels: Record<string, string> = {
  for_sale: "برای فروش",
  auction: "در مزایده",
  sold: "فروخته شده",
  taken: "واگذار شده",
  available: "موجود",
  unavailable: "نامشخص",
};

const saleTypeLabels: Record<string, string> = {
  fixed_price: "قیمت ثابت",
  auction: "مزایده",
  offer: "پیشنهاد قیمت",
  not_listed: "بدون آگهی فروش",
};

export default function NumberCardFront({
  number,
  onShowDetails,
}: NumberCardFrontProps) {
  const tomanPrice = number.sale.displayPrices?.toman;
  const originalPrice = number.sale.originalPrice;

  const hasTomanPrice =
    typeof tomanPrice === "number" && Number.isFinite(tomanPrice);

  const hasOriginalPrice =
    typeof originalPrice?.amount === "number" &&
    Number.isFinite(originalPrice.amount);

  return (
    <div className="number-card-front">
      <div className="number-card-front__top">
        <span className="number-card-front__category">
          TELEGRAM ANONYMOUS NUMBER
        </span>

        <span
          className={`number-card-front__status number-card-front__status--${number.sale.status}`}
        >
          {statusLabels[number.sale.status] ?? "نامشخص"}
        </span>
      </div>

      <div className="number-card-front__identity">
        <span className="number-card-front__symbol">+888</span>

        <h3 className="number-card-front__number">
          {number.phoneNumber}
        </h3>
      </div>

      <span className="number-card-front__sale-type">
        {saleTypeLabels[number.sale.type] ?? "نوع فروش نامشخص"}
      </span>

      <div className="number-card-front__price">
        {hasTomanPrice ? (
          <>
            <span className="number-card-front__price-value">
              {tomanPrice.toLocaleString("fa-IR")}
            </span>
            <span className="number-card-front__price-currency">
              تومان
            </span>
          </>
        ) : hasOriginalPrice ? (
          <>
            <span className="number-card-front__price-value">
              {originalPrice.amount.toLocaleString("en-US")}
            </span>
            <span className="number-card-front__price-currency">
              {originalPrice.currency}
            </span>
          </>
        ) : (
          <span className="number-card-front__price-unavailable">
            قیمت ثبت نشده
          </span>
        )}
      </div>

      <button
        type="button"
        className="number-card-front__details-button"
        onClick={onShowDetails}
      >
        مشاهده جزئیات
      </button>
    </div>
  );
}
