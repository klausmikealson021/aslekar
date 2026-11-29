
import type {
  ExclusiveService,
  ExclusiveServicesProps,
} from "../../types/exclusiveService.types";

import { useState } from "react";

import ServiceCardFront from "./components/ServiceCardFront/ServiceCardFront";
import ServiceCardBack from "./components/ServiceCardBack/ServiceCardBack";

import "./ServiceCard.css";

interface ServiceCardProps {
  service: ExclusiveService;
  onClick?: ExclusiveServicesProps["onServiceClick"];
}

export default function ServiceCard({
  service,
  onClick,
}: ServiceCardProps) {
  const [showBack, setShowBack] = useState(false);

  const handleNavigate = () => {
    if (!service.isActive || !onClick) return;

    onClick(service);
  };

  const handleFlip = () => {
    if (!service.isActive) return;

    setShowBack((current) => !current);
  };

  return (
    <article
      className={`service-card ${
        showBack ? "service-card--back" : ""
      } ${!service.isActive ? "service-card--disabled" : ""}`}
    >
      <div className="service-card__inner">
        <div className="service-card__front">
          <ServiceCardFront
            service={service}
            onClick={handleNavigate}
            onFlip={handleFlip}
          />
        </div>

        <div className="service-card__back">
          <ServiceCardBack
            service={service}
            onBack={() => setShowBack(false)}
          />
        </div>
      </div>
    </article>
  );
}
