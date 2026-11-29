
import type {
  ExclusiveService,
  ExclusiveServicesProps,
} from "../../types/exclusiveService.types";

import ServiceCard from "../ServiceCard/ServiceCard";

import "./ServiceGrid.css";

interface ServiceGridProps {
  services: readonly ExclusiveService[] | ExclusiveService[];
  onServiceClick?: ExclusiveServicesProps["onServiceClick"];
}

export default function ServiceGrid({
  services,
  onServiceClick,
}: ServiceGridProps) {
  return (
    <div className="service-grid">
      {services.map((service, index) => (
        <div
          key={service.id}
          className={`service-grid__item service-grid__item--${(index % 4) + 1}`}
        >
          <ServiceCard
            service={service}
            onClick={onServiceClick}
          />
        </div>
      ))}
    </div>
  );
}
