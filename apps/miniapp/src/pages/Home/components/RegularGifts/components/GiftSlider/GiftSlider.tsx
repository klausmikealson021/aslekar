
import GiftCard from "../GiftCard/GiftCard";
import type { RegularGift } from "../GiftCard/GiftCard";
import "./GiftSlider.css";

interface GiftSliderProps {
  gifts?: RegularGift[];
  loading?: boolean;
  error?: boolean;
}

export default function GiftSlider({
  gifts = [],
  loading = false,
  error = false,
}: GiftSliderProps) {
  if (loading) {
    return (
      <div className="gift-slider">
        <div className="gift-slider__message">
          در حال دریافت گیفت‌ها...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="gift-slider">
        <div className="gift-slider__message gift-slider__message--error">
          دریافت اطلاعات گیفت‌ها با مشکل مواجه شد.
        </div>
      </div>
    );
  }

  if (gifts.length === 0) {
    return (
      <div className="gift-slider">
        <div className="gift-slider__message">
          در حال حاضر گیفتی برای نمایش وجود ندارد.
        </div>
      </div>
    );
  }

  return (
    <div className="gift-slider">
      <div className="gift-slider__track">
        {gifts.map((gift) => (
          <GiftCard key={gift.id} gift={gift} />
        ))}
      </div>
    </div>
  );
}
