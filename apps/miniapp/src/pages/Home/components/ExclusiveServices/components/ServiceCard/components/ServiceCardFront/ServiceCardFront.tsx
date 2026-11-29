
import type { ExclusiveService } from "../../../../types/exclusiveService.types";

import { ArrowUpLeft, RotateCcw } from "lucide-react";
import "./ServiceCardFront.css";

interface ServiceCardFrontProps {
  service: ExclusiveService;
  onClick: () => void;
  onFlip: () => void;
}

export default function ServiceCardFront({
  service,
  onClick,
  onFlip,
}: ServiceCardFrontProps) {
  return (
    <div className="service-card-front">
      <button
        type="button"
        className="service-card-front__flip"
        onClick={onFlip}
        disabled={!service.isActive}
        aria-label="مشاهده اطلاعات سرویس"
        title="مشاهده پشت کارت"
      >
        <RotateCcw size={15} />
      </button>

      <div className="service-card-front__icon">
        {service.icon ? (
          <img src={service.icon} alt="" />
        ) : (
          <span className="service-card-front__placeholder">
            ON
          </span>
        )}
      </div>

      <div className="service-card-front__content">
        <h3 className="service-card-front__title">
          {service.title}
        </h3>

        <p className="service-card-front__description">
          {service.description}
        </p>
      </div>

      <button
        type="button"
        className="service-card-front__action"
        onClick={onClick}
        disabled={!service.isActive}
      >
        <span>ورود به صفحه محصول</span>
        <ArrowUpLeft size={17} />
      </button>
    </div>
  );
}
