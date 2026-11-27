
import type { CollectibleUsername } from "../../../../types/collectibleUsername.types";

interface UsernameCardFrontProps {
  username: CollectibleUsername;
  onShowDetails: () => void;
}

const statusLabels: Record<string, string> = {
  for_sale: "در حال فروش",
  auction: "حراج فعال",
  sold: "فروخته شده",
  taken: "تصاحب شده",
  available: "آزاد",
  unavailable: "نامشخص",
};

const saleTypeLabels: Record<string, string> = {
  fixed_price: "قیمت ثابت",
  auction: "مزایده",
  offer: "پیشنهاد خرید",
  not_listed: "لیست نشده",
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("fa-IR").format(amount);
}

export default function UsernameCardFront({
  username,
  onShowDetails,
}: UsernameCardFrontProps) {
  const tomanPrice = username.sale.displayPrices?.toman;
  const originalPrice = username.sale.originalPrice;

  const hasTomanPrice =
    typeof tomanPrice === "number" && Number.isFinite(tomanPrice);

  const hasOriginalPrice =
    typeof originalPrice?.amount === "number" &&
    Number.isFinite(originalPrice.amount);

  const status = username.sale.status;
  const saleType = username.sale.type;

  return (
    <div className="username-card-front">
      <div className="username-card-front__top">
        <span className="username-card-front__category">
          COLLECTIBLE USERNAME
        </span>

        <span
          className={`username-card-front__status username-card-front__status--${status}`}
        >
          {statusLabels[status] ?? "نامشخص"}
        </span>
      </div>

      <div className="username-card-front__identity">
        <span className="username-card-front__symbol">@</span>

        <h3 className="username-card-front__username" dir="ltr">
          {username.username.replace(/^@/, "")}
        </h3>
      </div>

      <div className="username-card-front__sale-type">
        {saleTypeLabels[saleType] ?? "نامشخص"}
      </div>

      <div className="username-card-front__price">
        {hasTomanPrice ? (
          <>
            <span className="username-card-front__price-value">
              {formatPrice(tomanPrice!)}
            </span>
            <span className="username-card-front__price-currency">
              تومان
            </span>
          </>
        ) : hasOriginalPrice ? (
          <>
            <span className="username-card-front__price-value">
              {formatPrice(originalPrice!.amount)}
            </span>
            <span className="username-card-front__price-currency">
              {originalPrice!.currency}
            </span>
          </>
        ) : (
          <span className="username-card-front__price-unavailable">
            قیمت ثبت نشده
          </span>
        )}
      </div>

      <button
        type="button"
        className="username-card-front__details-button"
        onClick={onShowDetails}
      >
        مشاهده جزئیات
      </button>
    </div>
  );
}
