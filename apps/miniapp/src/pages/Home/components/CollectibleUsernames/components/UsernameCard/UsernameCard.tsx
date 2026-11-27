
import { useState } from "react";
import type { CollectibleUsername } from "../../types/collectibleUsername.types";

import UsernameCardFront from "./components/UsernameCardFront/UsernameCardFront";
import UsernameCardBack from "./components/UsernameCardBack/UsernameCardBack";

import "./UsernameCard.css";

interface UsernameCardProps {
  username: CollectibleUsername;
}

export default function UsernameCard({ username }: UsernameCardProps) {
  const [showBack, setShowBack] = useState(false);

  const handleShowDetails = () => {
    setShowBack(true);
  };

  const handleBack = () => {
    setShowBack(false);
  };

  return (
    <article
      className={`username-card ${
        showBack ? "username-card--back" : ""
      }`}
    >
      <div className="username-card__inner">
        <div className="username-card__front">
          <UsernameCardFront
            username={username}
            onShowDetails={handleShowDetails}
          />
        </div>

        <div className="username-card__back">
          <UsernameCardBack
            username={username}
            onBack={handleBack}
          />
        </div>
      </div>
    </article>
  );
}
