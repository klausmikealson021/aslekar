
import "./GiftCardFront.css";
import type { CollectibleGift } from "../../../../types/collectibleGift.types";

interface GiftCardFrontProps {
  gift: CollectibleGift;
  onShowDetails: () => void;
}

export default function GiftCardFront({
  gift,
  onShowDetails,
}: GiftCardFrontProps) {
  return (
    <div className="gift-card-front">
      <div className="gift-card-front__media">
        {gift.media.url ? (
          <img
            src={gift.media.url}
            alt={gift.title}
          />
        ) : (
          <span>Gift Media</span>
        )}
      </div>

      <div className="gift-card-front__info">
        <h3>{gift.title}</h3>

        {gift.number !== undefined && (
          <span>#{gift.number}</span>
        )}
      </div>

      <button type="button" onClick={onShowDetails}>
        مشاهده جزئیات
      </button>
    </div>
  );
}
