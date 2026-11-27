
import type { AnonymousNumber } from "./types/anonymousNumber.types";

import NumberSectionHeader from "./components/NumberSectionHeader/NumberSectionHeader";
import NumberSlider from "./components/NumberSlider/NumberSlider";

import "./AnonymousNumbers.css";

interface AnonymousNumbersProps {
  numbers?: AnonymousNumber[];
  loading?: boolean;
  error?: string | null;
  onViewAll?: () => void;
}

export default function AnonymousNumbers({
  numbers = [],
  loading = false,
  error = null,
  onViewAll,
}: AnonymousNumbersProps) {
  return (
    <section className="anonymous-numbers">
      <NumberSectionHeader onViewAll={onViewAll} />

      {loading ? (
        <div className="anonymous-numbers__message">
          در حال دریافت شماره‌های ناشناس...
        </div>
      ) : error ? (
        <div className="anonymous-numbers__message anonymous-numbers__message--error">
          {error}
        </div>
      ) : numbers.length === 0 ? (
        <div className="anonymous-numbers__message">
          در حال حاضر هیچ شماره ناشناسی برای نمایش وجود نداره.
        </div>
      ) : (
        <NumberSlider numbers={numbers} />
      )}
    </section>
  );
}
