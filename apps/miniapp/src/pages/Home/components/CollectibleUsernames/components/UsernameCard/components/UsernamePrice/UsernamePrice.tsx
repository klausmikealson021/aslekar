
import type {
  CollectibleUsername,
  UsernamePrice as Price,
} from "../../../../types/collectibleUsername.types";

interface UsernamePriceProps {
  username: CollectibleUsername;
}

const currencyLabels: Record<string, string> = {
  TON: "TON",
  STARS: "Stars",
  GRAM: "GRAM",
  USDT: "USDT",
};

function formatAmount(amount: number) {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 4,
  }).format(amount);
}

function PriceValue({ price }: { price: Price }) {
  return (
    <strong dir="ltr">
      {formatAmount(price.amount)}{" "}
      {currencyLabels[price.currency] ?? price.currency}
    </strong>
  );
}

export default function UsernamePrice({
  username,
}: UsernamePriceProps) {
  const sale = username.sale;
  const displayPrices = sale.displayPrices;
  const auction = sale.auction;

  const hasDisplayPrices =
    displayPrices &&
    Object.values(displayPrices).some(
      (value) => typeof value === "number" && Number.isFinite(value),
    );

  const hasAuctionDetails =
    auction?.currentBid ||
    auction?.highestBid ||
    auction?.minimumBid ||
    auction?.endsAt;

  return (
    <section className="username-price">
      <h4 className="username-price__title">
        اطلاعات قیمت و پیشنهادها
      </h4>

      {sale.originalPrice && (
        <div className="username-price__row">
          <span>قیمت اصلی</span>
          <PriceValue price={sale.originalPrice} />
        </div>
      )}

      {hasDisplayPrices && (
        <div className="username-price__display">
          {typeof displayPrices.toman === "number" && (
            <div className="username-price__row">
              <span>قیمت به تومان</span>
              <strong>
                {formatAmount(displayPrices.toman)} تومان
              </strong>
            </div>
          )}

          {typeof displayPrices.ton === "number" && (
            <div className="username-price__row">
              <span>معادل TON</span>
              <strong dir="ltr">
                {formatAmount(displayPrices.ton)} TON
              </strong>
            </div>
          )}

          {typeof displayPrices.usdt === "number" && (
            <div className="username-price__row">
              <span>معادل USDT</span>
              <strong dir="ltr">
                {formatAmount(displayPrices.usdt)} USDT
              </strong>
            </div>
          )}

          {typeof displayPrices.gram === "number" && (
            <div className="username-price__row">
              <span>معادل GRAM</span>
              <strong dir="ltr">
                {formatAmount(displayPrices.gram)} GRAM
              </strong>
            </div>
          )}

          {typeof displayPrices.stars === "number" && (
            <div className="username-price__row">
              <span>معادل Stars</span>
              <strong dir="ltr">
                {formatAmount(displayPrices.stars)} Stars
              </strong>
            </div>
          )}
        </div>
      )}

      {hasAuctionDetails && (
        <div className="username-price__auction">
          <h5>اطلاعات حراج</h5>

          {auction.currentBid && (
            <div className="username-price__row">
              <span>قیمت فعلی</span>
              <PriceValue price={auction.currentBid} />
            </div>
          )}

          {auction.highestBid && (
            <div className="username-price__row">
              <span>بالاترین پیشنهاد</span>
              <PriceValue price={auction.highestBid} />
            </div>
          )}

          {auction.minimumBid && (
            <div className="username-price__row">
              <span>حداقل پیشنهاد</span>
              <PriceValue price={auction.minimumBid} />
            </div>
          )}

          {auction.endsAt && (
            <div className="username-price__row">
              <span>پایان حراج</span>
              <strong>
                {new Date(auction.endsAt).toLocaleString("fa-IR")}
              </strong>
            </div>
          )}
        </div>
      )}

      {sale.recentOffers && sale.recentOffers.length > 0 && (
        <div className="username-price__offers">
          <h5>آخرین پیشنهادها</h5>

          {sale.recentOffers.slice(0, 3).map((offer, index) => (
            <div
              className="username-price__row"
              key={`${offer.currency}-${offer.amount}-${index}`}
            >
              <span>
                {offer.createdAt
                  ? new Date(offer.createdAt).toLocaleString("fa-IR")
                  : "پیشنهاد ثبت‌شده"}
              </span>

              <strong dir="ltr">
                {formatAmount(offer.amount)}{" "}
                {currencyLabels[offer.currency] ?? offer.currency}
              </strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
