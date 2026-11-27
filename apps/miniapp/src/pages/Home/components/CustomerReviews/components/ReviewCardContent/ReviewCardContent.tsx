
import { BadgeCheck, Star } from "lucide-react";

import type {
  CustomerReview,
  CustomerReviewsProps,
} from "../../types/customerReview.types";

interface ReviewCardContentProps {
  review: CustomerReview;
  onCustomerClick?: CustomerReviewsProps["onCustomerClick"];
  onProductClick?: CustomerReviewsProps["onProductClick"];
}

function formatReviewDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "تاریخ نامشخص";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default function ReviewCardContent({
  review,
  onCustomerClick,
  onProductClick,
}: ReviewCardContentProps) {
  const customerInitial =
    review.customer.displayName.trim().charAt(0) || "?";

  return (
    <div className="review-card-content">
      <div className="review-card-content__customer">
        <button
          type="button"
          className="review-card-content__customer-button"
          onClick={() => onCustomerClick?.(review.customer)}
          disabled={!onCustomerClick}
          aria-label={`مشاهده پروفایل ${review.customer.displayName}`}
        >
          {review.customer.avatarUrl ? (
            <img
              className="review-card-content__avatar"
              src={review.customer.avatarUrl}
              alt=""
              loading="lazy"
            />
          ) : (
            <span className="review-card-content__avatar-placeholder">
              {customerInitial}
            </span>
          )}

          <span className="review-card-content__customer-name">
            {review.customer.displayName}
          </span>
        </button>

        {review.isPurchaseVerified && (
          <span className="review-card-content__verified">
            <BadgeCheck size={16} />
            خرید تأییدشده
          </span>
        )}
      </div>

      <div
        className="review-card-content__rating"
        aria-label={`امتیاز ${review.rating} از ۵`}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={17}
            fill={index < review.rating ? "currentColor" : "none"}
            className={
              index < review.rating
                ? "review-card-content__star review-card-content__star--filled"
                : "review-card-content__star"
            }
          />
        ))}
      </div>

      <blockquote className="review-card-content__text">
        {review.content}
      </blockquote>

      <div className="review-card-content__product">
        <span className="review-card-content__product-label">
          محصول خریداری‌شده
        </span>

        <button
          type="button"
          className="review-card-content__product-button"
          onClick={() => onProductClick?.(review.product)}
          disabled={!onProductClick}
        >
          {review.product.imageUrl && (
            <img
              src={review.product.imageUrl}
              alt=""
              className="review-card-content__product-image"
              loading="lazy"
            />
          )}

          <span>{review.product.title}</span>
        </button>
      </div>

      <time
        className="review-card-content__date"
        dateTime={review.createdAt}
      >
        {formatReviewDate(review.createdAt)}
      </time>
    </div>
  );
}
