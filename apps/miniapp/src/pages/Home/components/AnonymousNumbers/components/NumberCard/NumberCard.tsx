
import { useState } from "react";
import type { AnonymousNumber } from "../../types/anonymousNumber.types";

import NumberCardFront from "./components/NumberCardFront/NumberCardFront";
import NumberCardBack from "./components/NumberCardBack/NumberCardBack";

import "./NumberCard.css";

interface NumberCardProps {
  number: AnonymousNumber;
}

export default function NumberCard({ number }: NumberCardProps) {
  const [showBack, setShowBack] = useState(false);

  const handleShowDetails = () => {
    setShowBack(true);
  };

  const handleBack = () => {
    setShowBack(false);
  };

  return (
    <article
      className={`number-card ${
        showBack ? "number-card--back" : ""
      }`}
    >
      <div className="number-card__inner">
        <div className="number-card__front">
          <NumberCardFront
            number={number}
            onShowDetails={handleShowDetails}
          />
        </div>

        <div className="number-card__back">
          <NumberCardBack
            number={number}
            onBack={handleBack}
          />
        </div>
      </div>
    </article>
  );
}
