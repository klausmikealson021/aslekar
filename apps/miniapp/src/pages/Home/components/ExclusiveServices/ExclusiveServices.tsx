
import type { ExclusiveServicesProps } from "./types/exclusiveService.types";

import ServiceGrid from "./components/ServiceGrid/ServiceGrid";

import "./ExclusiveServices.css";

const defaultServices = [
  {
  id: "sender",
  title: "خدمات سندر",
  description: "خرید اشتراک خدمات سندر",
  icon: "/images/home/sender/seder.png",
  isActive: true,
},
  {
  id: "member-uploader",
  title: "ممبر آپلودر",
  description: "خدمات افزایش ممبر",
  icon: "/images/home/uploder/uploader.png",
  isActive: true,
},
  {
    id: "group-manager",
    title: "ضد لینک و مدیریت گروه",
    description: "ابزارهای مدیریت گروه",
    icon: "/images/home/manag/manag.png",
    isActive: true,
  },
  {
    id: "music-player",
    title: "موزیک پلیر",
    description: "خدمات پخش موسیقی",
    icon: "/images/home/manag/music.png",
    isActive: true,
  },
] as const;

export default function ExclusiveServices({
  services,
  loading = false,
  error = null,
  onServiceClick,
}: ExclusiveServicesProps) {
  const serviceItems = services ?? [...defaultServices];

  return (
    <section className="exclusive-services">
      <div className="exclusive-services__header">
        <div className="exclusive-services__heading">
          <span className="exclusive-services__eyebrow">
            ORIGINAL NET SERVICES
          </span>

          <h2 className="exclusive-services__title">
            سرویس‌های اختصاصی
          </h2>

          <p className="exclusive-services__description">
            ابزارها و خدمات اختصاصی تلگرام
          </p>
        </div>
      </div>

      {loading ? (
        <div className="exclusive-services__message">
          در حال دریافت سرویس‌ها...
        </div>
      ) : error ? (
        <div className="exclusive-services__message exclusive-services__message--error">
          {error}
        </div>
      ) : (
        <ServiceGrid
          services={serviceItems}
          onServiceClick={onServiceClick}
        />
      )}
    </section>
  );
}
