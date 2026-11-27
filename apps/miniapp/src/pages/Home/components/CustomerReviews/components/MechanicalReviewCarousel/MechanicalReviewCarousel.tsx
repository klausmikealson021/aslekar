
import { useRef, useState } from "react";

import type {
  CustomerReview,
  CustomerReviewsProps,
} from "../../types/customerReview.types";

import ReviewCard from "../ReviewCard/ReviewCard";
import ReviewControls from "../ReviewControls/ReviewControls";

interface MechanicalReviewCarouselProps {
  reviews: CustomerReview[];
  onCustomerClick?: CustomerReviewsProps["onCustomerClick"];
  onProductClick?: CustomerReviewsProps["onProductClick"];
}

export default function MechanicalReviewCarousel({
  reviews,
  onCustomerClick,
  onProductClick,
}: MechanicalReviewCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const pointerStartX = useRef<number | null>(null);

  const total = reviews.length;

  const goToNext = () => {
    setActiveIndex((current) => (current + 1) % total);
  };

  const goToPrevious = () => {
    setActiveIndex((current) => (current - 1 + total) % total);
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    pointerStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (pointerStartX.current === null) return;

    const distance =
      event.clientX - pointerStartX.current;

    if (Math.abs(distance) > 45) {
      // در چیدمان RTL، کشیدن به راست کارت قبلی را نشان می‌دهد.
      if (distance > 0) {
        goToPrevious();
      } else {
        goToNext();
      }
    }

    pointerStartX.current = null;
  };

  const handlePointerCancel = () => {
    pointerStartX.current = null;
  };

  const getCardOffset = (index: number) => {
    let offset = index - activeIndex;

    if (offset > total / 2) {
      offset -= total;
    }

    if (offset < -total / 2) {
      offset += total;
    }

    return offset;
  };

  const visibleReviews = reviews
    .map((review, index) => ({
      review,
      offset: getCardOffset(index),
    }))
    .filter(({ offset }) => Math.abs(offset) <= 2)
    .sort((a, b) => b.offset - a.offset);

  return (
    <div className="mechanical-review-carousel">
      <div
        className="mechanical-review-carousel__viewport"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        role="region"
        aria-label="اسلایدر نظرات مشتریان"
      >
        <div className="mechanical-review-carousel__stage">
          {visibleReviews.map(({ review, offset }) => (
            <ReviewCard
              key={review.id}
              review={review}
              offset={offset}
              onCustomerClick={onCustomerClick}
              onProductClick={onProductClick}
            />
          ))}
        </div>
      </div>

      <ReviewControls
        currentIndex={activeIndex}
        total={total}
        onPrevious={goToPrevious}
        onNext={goToNext}
      />
    </div>
  );
}
