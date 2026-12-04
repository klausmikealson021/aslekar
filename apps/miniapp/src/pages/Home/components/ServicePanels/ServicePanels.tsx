import "./Popups/ProductPopup.css";
import { useState } from "react";
import "./ServicePanels.css";

import premiumIcon from "./assets/Telegram_Premium_Star.webp";
import starsIcon from "./assets/Telegram_Stars_Icon.webp";

import PremiumPopup from "./Popups/PremiumPopup/PremiumPopup";
import StarsPopup from "./Popups/StarsPopup/StarsPopup";

const services = [
  {
    id: "premium",
    englishTitle: "TELEGRAM PREMIUM",
    persianTitle: "تلگرام پریمیوم",
    action: "مشاهده سرویس",
    theme: "premium",
    icon: premiumIcon,
  },
  {
    id: "stars",
    englishTitle: "TELEGRAM STARS",
    persianTitle: "تلگرام استارز",
    action: "مشاهده سرویس",
    theme: "stars",
    icon: starsIcon,
  },
];

interface ServicePanelsProps {
  sessionId: string | null;
}

export default function ServicePanels({ sessionId }: ServicePanelsProps) {
  const [activePopup, setActivePopup] = useState<string | null>(null);

  return (
    <>
      <section className="service-panels" aria-label="خدمات تلگرام">
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            className={`service-panel service-panel--${service.theme}`}
            aria-label={service.persianTitle}
            onClick={() => setActivePopup(service.id)}
          >
            <span className="service-panel__icon-wrap">
              <img
                className="service-panel__icon"
                src={service.icon}
                alt=""
                aria-hidden="true"
              />
            </span>

            <span className="service-panel__content">
              <span className="service-panel__english">
                {service.englishTitle}
              </span>

              <span className="service-panel__title">
                {service.persianTitle}
              </span>

              <span className="service-panel__action">
                {service.action}
                <span aria-hidden="true">←</span>
              </span>
            </span>

            <span className="service-panel__glow" aria-hidden="true" />
          </button>
        ))}
      </section>

      {activePopup === "premium" && (
        <PremiumPopup
          sessionId={sessionId}
          onClose={() => setActivePopup(null)}
        />
      )}

      {activePopup === "stars" && (
        <StarsPopup
          sessionId={sessionId}
          onClose={() => setActivePopup(null)}
        />
      )}
    </>
  );
}
