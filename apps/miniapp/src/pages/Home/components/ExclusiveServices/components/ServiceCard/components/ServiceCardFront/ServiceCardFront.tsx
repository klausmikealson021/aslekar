
import type { ExclusiveService } from "../../../../types/exclusiveService.types";

import { ArrowUpLeft } from "lucide-react";

interface ServiceCardFrontProps {
  service: ExclusiveService;
  onClick: () => void;
}

export default function ServiceCardFront({
  service,
  onClick,
}: ServiceCardFrontProps) {
  return (
    <button
      type="button"
      className="service-card-front"
      onClick={onClick}
      disabled={!service.isActive}
    >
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

      <span className="service-card-front__action">
        <span>مشاهده سرویس</span>
        <ArrowUpLeft size={17} />
      </span>
    </button>
  );
}
