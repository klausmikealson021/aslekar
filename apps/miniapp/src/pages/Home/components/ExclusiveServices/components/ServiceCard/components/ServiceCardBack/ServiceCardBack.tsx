
import type { ExclusiveService } from "../../../../types/exclusiveService.types";

import { ArrowRight } from "lucide-react";

interface ServiceCardBackProps {
  service: ExclusiveService;
  onBack: () => void;
}

export default function ServiceCardBack({
  service,
  onBack,
}: ServiceCardBackProps) {
  return (
    <div className="service-card-back">
      <button
        type="button"
        className="service-card-back__back-button"
        onClick={onBack}
        aria-label="بازگشت"
      >
        <ArrowRight size={18} />
      </button>

      <div className="service-card-back__content">
        <span className="service-card-back__eyebrow">
          ORIGINAL NET
        </span>

        <h3 className="service-card-back__title">
          {service.title}
        </h3>

        <p className="service-card-back__description">
          برای مشاهده توضیحات، امکانات و پلن‌های اشتراک این سرویس
          وارد صفحه اختصاصی آن شوید.
        </p>

        <span className="service-card-back__status">
          {service.isActive ? "سرویس فعال" : "به‌زودی"}
        </span>
      </div>
    </div>
  );
}
