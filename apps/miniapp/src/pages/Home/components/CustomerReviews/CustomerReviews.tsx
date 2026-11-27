
import type {
  CustomerReviewsProps,
} from "./types/customerReview.types";

import ReviewsHeader from "./components/ReviewsHeader/ReviewsHeader";
import MechanicalReviewCarousel from "./components/MechanicalReviewCarousel/MechanicalReviewCarousel";

import "./CustomerReviews.css";

export default function CustomerReviews({
  reviews = [],
  loading = false,
  error = null,
  onCustomerClick,
  onProductClick,
}: CustomerReviewsProps) {
  const approvedReviews = reviews.filter(
    (review) => review.isApproved
  );

  return (
    <section className="customer-reviews" aria-label="نظرات مشتریان">
      <ReviewsHeader />

      {loading ? (
        <div className="customer-reviews__message">
          در حال دریافت نظرات مشتریان...
        </div>
      ) : error ? (
        <div className="customer-reviews__message customer-reviews__message--error">
          {error}
        </div>
      ) : approvedReviews.length === 0 ? (
        <div className="customer-reviews__message">
          هنوز نظر تأییدشده‌ای برای نمایش وجود ندارد.
        </div>
      ) : (
        <MechanicalReviewCarousel
          reviews={approvedReviews}
          onCustomerClick={onCustomerClick}
          onProductClick={onProductClick}
        />
      )}
    </section>
  );
}
