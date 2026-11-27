
import type {
  OriginalGiftPrice,
  GiftDisplayPrices,
} from "../../../../types/collectibleGift.types";

import "./GiftPrice.css";

interface GiftPriceProps {
  originalPrice?: OriginalGiftPrice;
  displayPrices?: GiftDisplayPrices;
}

const formatPrice = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export default function GiftPrice({
  originalPrice,
  displayPrices,
}: GiftPriceProps) {
  const hasDisplayPrices =
    displayPrices &&
    Object.values(displayPrices).some(
      (value) => value !== undefined
    );

  return (
    <div className="gift-price">
      {displayPrices?.toman !== undefined && (
        <div className="gift-price__main">
          <span className="gift-price__label">قیمت</span>

          <strong>
            {formatPrice(displayPrices.toman)}
          </strong>

          <span className="gift-price__unit">تومان</span>
        </div>
      )}

      {hasDisplayPrices && (
        <div className="gift-price__equivalents">
          {displayPrices?.usdt !== undefined && (
            <span>
              {displayPrices.usdt} USDT
            </span>
          )}

          {displayPrices?.gram !== undefined && (
            <span>
              {displayPrices.gram} GRAM
            </span>
          )}

          {displayPrices?.stars !== undefined && (
            <span>
              {formatPrice(displayPrices.stars)} STARS
            </span>
          )}
        </div>
      )}

      {originalPrice && (
        <div className="gift-price__original">
          قیمت منبع:{" "}
          {originalPrice.amount} {originalPrice.currency}
        </div>
      )}

      {!hasDisplayPrices && !originalPrice && (
        <div className="gift-price__unavailable">
          قیمت در دسترس نیست
        </div>
      )}
    </div>
  );
}
