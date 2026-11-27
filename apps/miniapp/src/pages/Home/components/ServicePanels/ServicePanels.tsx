
import "./ServicePanels.css";

const services = [
  {
    id: "premium",
    englishTitle: "TELEGRAM PREMIUM",
    persianTitle: "تلگرام پریمیوم",
    action: "مشاهده سرویس",
    theme: "premium",
  },
  {
    id: "stars",
    englishTitle: "TELEGRAM STARS",
    persianTitle: "تلگرام استارز",
    action: "مشاهده سرویس",
    theme: "stars",
  },
];

export default function ServicePanels() {
  return (
    <section className="service-panels" aria-label="خدمات تلگرام">
      {services.map((service) => (
        <button
          key={service.id}
          type="button"
          className={`service-panel service-panel--${service.theme}`}
          aria-label={service.persianTitle}
        >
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
        </button>
      ))}
    </section>
  );
}
