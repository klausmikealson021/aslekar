
import { useState } from "react";
import type { CollectibleGift } from "../../types/collectibleGift.types";

import GiftCardFront from "./components/GiftCardFront/GiftCardFront";
import GiftCardBack from "./components/GiftCardBack/GiftCardBack";

import "./CollectibleGiftCard.css";

interface CollectibleGiftCardProps {
  gift: CollectibleGift;
}

export default function CollectibleGiftCard({
  gift,
}: CollectibleGiftCardProps) {
  const [showBack, setShowBack] = useState(false);

  const toggleCard = () => {
    setShowBack((current) => !current);
  };

  return (
    <article
      className={`collectible-gift-card ${
        showBack ? "collectible-gift-card--back" : ""
      }`}
    >
      <div className="collectible-gift-card__inner">
        <div className="collectible-gift-card__front">
          <GiftCardFront
            gift={gift}
            onShowDetails={toggleCard}
          />
        </div>

        <div className="collectible-gift-card__back">
          <GiftCardBack
            gift={gift}
            onBack={toggleCard}
          />
        </div>
      </div>
    </article>
  );
}
