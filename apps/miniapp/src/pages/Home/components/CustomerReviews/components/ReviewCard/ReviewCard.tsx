
import type {
  CustomerReview,
  CustomerReviewsProps,
} from "../../types/customerReview.types";

import ReviewCardContent from "../ReviewCardContent/ReviewCardContent";

interface ReviewCardProps {
  review: CustomerReview;
  offset: number;
  onCustomerClick?: CustomerReviewsProps["onCustomerClick"];
  onProductClick?: CustomerReviewsProps["onProductClick"];
}

export default function ReviewCard({
  review,
  offset,
  onCustomerClick,
  onProductClick,
}: ReviewCardProps) {
  const distance = Math.abs(offset);

  const transform = `
    translateX(${offset * 72}%)
    translateZ(${-distance * 75}px)
    rotateY(${offset * -13}deg)
    scale(${1 - distance * 0.09})
  `;

  return (
    <article
      className={`review-card ${
        offset === 0 ? "review-card--active" : "review-card--side"
      }`}
      style={{
        transform,
        zIndex: 10 - distance,
        opacity: 1 - distance * 0.22,
      }}
      aria-hidden={offset !== 0}
    >
      <div className="review-card__frame">
        <div className="review-card__top">
          <span className="review-card__serial">
            ON / REVIEW
          </span>

          <span className="review-card__number">
            {String(review.id).slice(0, 8)}
          </span>
        </div>

        <ReviewCardContent
          review={review}
          onCustomerClick={onCustomerClick}
          onProductClick={onProductClick}
        />

        <div className="review-card__bottom">
          <span>ORIGINAL NET</span>
          <span className="review-card__bottom-mark">
            VERIFIED EXPERIENCE
          </span>
        </div>
      </div>
    </article>
  );
}
