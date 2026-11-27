
import { MessageSquareQuote } from "lucide-react";

export default function ReviewsHeader() {
  return (
    <div className="reviews-header">
      <div className="reviews-header__content">
        <span className="reviews-header__eyebrow">
          ORIGINAL NET / CUSTOMER FEEDBACK
        </span>

        <h2 className="reviews-header__title">
          نظرات مشتریان
        </h2>

        <p className="reviews-header__description">
          تجربه واقعی کاربران از خرید و خدمات ORIGINAL NET
        </p>
      </div>

      <div className="reviews-header__symbol" aria-hidden="true">
        <MessageSquareQuote size={27} strokeWidth={1.5} />
      </div>
    </div>
  );
}

