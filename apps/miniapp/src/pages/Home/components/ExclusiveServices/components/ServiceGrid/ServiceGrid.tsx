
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
      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
          onClick={onServiceClick}
        />
      ))}
    </div>
  );
}
