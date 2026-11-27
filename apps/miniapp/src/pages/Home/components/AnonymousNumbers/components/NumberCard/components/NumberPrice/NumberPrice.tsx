
import type { NumberSale } from "../../../../types/anonymousNumber.types";

interface NumberPriceProps {
  sale: NumberSale;
}

const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US");

const formatDate = (date: string) =>
  new Date(date).toLocaleString("fa-IR");

export default function NumberPrice({ sale }: NumberPriceProps) {
  const prices = sale.displayPrices;
  const auction = sale.auction;
  const offers = sale.recentOffers ?? [];

  const hasDisplayPrices =
    prices &&
    Object.values(prices).some(
      (value) => typeof value === "number" && Number.isFinite(value)
    );

  return (
    <section className="number-price">
      <h4 className="number-price__title">اطلاعات قیمت</h4>

      {sale.originalPrice && (
        <div className="number-price__item">
          <span className="number-price__label">قیمت اصلی</span>
          <span className="number-price__value number-price__value--primary">
            {formatAmount(sale.originalPrice.amount)}
            <span className="number-price__currency">
              {sale.originalPrice.currency}
            </span>
          </span>
        </div>
      )}

      {hasDisplayPrices && (
        <div className="number-price__list">
          {prices?.toman !== undefined && (
            <div className="number-price__item">
              <span className="number-price__label">قیمت تومان</span>
              <span className="number-price__value">
                {prices.toman.toLocaleString("fa-IR")} تومان
              </span>
            </div>
          )}

          {prices?.ton !== undefined && (
            <div className="number-price__item">
              <span className="number-price__label">معادل TON</span>
              <span className="number-price__value">
                {formatAmount(prices.ton)} TON
              </span>
            </div>
          )}

          {prices?.usdt !== undefined && (
            <div className="number-price__item">
              <span className="number-price__label">معادل USDT</span>
              <span className="number-price__value">
                {formatAmount(prices.usdt)} USDT
              </span>
            </div>
          )}

          {prices?.gram !== undefined && (
            <div className="number-price__item">
              <span className="number-price__label">معادل GRAM</span>
              <span className="number-price__value">
                {formatAmount(prices.gram)} GRAM
              </span>
            </div>
          )}

          {prices?.stars !== undefined && (
            <div className="number-price__item">
              <span className="number-price__label">معادل Stars</span>
              <span className="number-price__value">
                {formatAmount(prices.stars)} Stars
              </span>
            </div>
          )}
        </div>
      )}

      {!sale.originalPrice && !hasDisplayPrices && (
        <p className="number-price__empty">
          اطلاعات قیمت در دسترس نیست.
        </p>
      )}

      {auction && (
        <div className="number-price__section number-price__auction">
          <h5 className="number-price__section-title">اطلاعات مزایده</h5>

          {auction.currentBid && (
            <div className="number-price__item">
              <span className="number-price__label">پیشنهاد فعلی</span>
              <span className="number-price__value">
                {formatAmount(auction.currentBid.amount)}{" "}
                {auction.currentBid.currency}
              </span>
            </div>
          )}

          {auction.highestBid && (
            <div className="number-price__item">
              <span className="number-price__label">بالاترین پیشنهاد</span>
              <span className="number-price__value">
                {formatAmount(auction.highestBid.amount)}{" "}
                {auction.highestBid.currency}
              </span>
            </div>
          )}

          {auction.minimumBid && (
            <div className="number-price__item">
              <span className="number-price__label">حداقل پیشنهاد</span>
              <span className="number-price__value">
                {formatAmount(auction.minimumBid.amount)}{" "}
                {auction.minimumBid.currency}
              </span>
            </div>
          )}

          {auction.endsAt && (
            <div className="number-price__item">
              <span className="number-price__label">پایان مزایده</span>
              <span className="number-price__value">
                {formatDate(auction.endsAt)}
              </span>
            </div>
          )}
        </div>
      )}

      {offers.length > 0 && (
        <div className="number-price__section">
          <h5 className="number-price__section-title">
            آخرین پیشنهادهای خرید
          </h5>

          {offers.slice(0, 3).map((offer, index) => (
            <div className="number-price__offer" key={index}>
              <span className="number-price__offer-amount">
                {formatAmount(offer.amount)} {offer.currency}
              </span>

              {offer.createdAt && (
                <span className="number-price__offer-date">
                  {formatDate(offer.createdAt)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
