import "./GiftCardBack.css";
import type { CollectibleGift } from "../../../../types/collectibleGift.types";

import GiftAttributes from "../GiftAttributes/GiftAttributes";
import GiftPrice from "../GiftPrice/GiftPrice";

interface GiftCardBackProps {
  gift: CollectibleGift;
  onBack: () => void;
}

export default function GiftCardBack({
  gift,
  onBack,
}: GiftCardBackProps) {
  return (
    <div className="gift-card-back">
      <div className="gift-card-back__header">
        <h3>{gift.title}</h3>

        {gift.number !== undefined && (
          <span>#{gift.number}</span>
        )}
      </div>

      <div className="gift-card-back__content">
        <GiftAttributes attributes={gift.attributes} />

        <GiftPrice
          originalPrice={gift.sale.originalPrice}
          displayPrices={gift.sale.displayPrices}
        />
      </div>

      <button type="button" onClick={onBack}>
        بازگشت
      </button>
    </div>
  );
}
