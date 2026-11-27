
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ReviewControlsProps {
  currentIndex: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
}

export default function ReviewControls({
  currentIndex,
  total,
  onPrevious,
  onNext,
}: ReviewControlsProps) {
  const currentNumber = String(currentIndex + 1).padStart(2, "0");
  const totalNumber = String(total).padStart(2, "0");

  return (
    <div className="review-controls">
      <button
        type="button"
        className="review-controls__button"
        onClick={onPrevious}
        disabled={total <= 1}
        aria-label="نظر قبلی"
      >
        <ChevronRight size={21} />
      </button>

      <div className="review-controls__counter" aria-live="polite">
        <span className="review-controls__current">
          {currentNumber}
        </span>

        <span className="review-controls__separator">
          /
        </span>

        <span className="review-controls__total">
          {totalNumber}
        </span>
      </div>

      <button
        type="button"
        className="review-controls__button"
        onClick={onNext}
        disabled={total <= 1}
        aria-label="نظر بعدی"
      >
        <ChevronLeft size={21} />
      </button>
    </div>
  );
}
