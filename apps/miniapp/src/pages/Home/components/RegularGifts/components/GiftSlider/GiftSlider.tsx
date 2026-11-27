
import { useEffect, useMemo, useRef } from "react";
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
  const trackRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const pauseUntilRef = useRef(0);

  const displayedGifts = useMemo(() => {
    const shuffled = [...gifts];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, 6);
  }, [gifts]);

  useEffect(() => {
    const track = trackRef.current;

    if (!track || displayedGifts.length <= 3) return;

    const interval = window.setInterval(() => {
      if (
        document.hidden ||
        isHoveredRef.current ||
        isDraggingRef.current ||
        Date.now() < pauseUntilRef.current
      ) {
        return;
      }

      const firstItem = track.querySelector<HTMLElement>(
        ".gift-slider__item"
      );

      if (!firstItem) return;

      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      const step = firstItem.getBoundingClientRect().width + gap;

      const maxScroll = track.scrollWidth - track.clientWidth;
      const currentPosition = Math.abs(track.scrollLeft);

      if (maxScroll <= 2) return;

      if (currentPosition >= maxScroll - step * 0.45) {
        track.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        track.scrollBy({
          left: -step,
          behavior: "smooth",
        });
      }
    }, 3500);

    return () => {
      window.clearInterval(interval);
    };
  }, [displayedGifts]);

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
      <div
        ref={trackRef}
        className="gift-slider__track"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") {
            isHoveredRef.current = true;
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") {
            isHoveredRef.current = false;
          }
        }}
        onPointerDown={() => {
          isDraggingRef.current = true;
        }}
        onPointerUp={() => {
          isDraggingRef.current = false;
          pauseUntilRef.current = Date.now() + 3500;
        }}
        onPointerCancel={() => {
          isDraggingRef.current = false;
          pauseUntilRef.current = Date.now() + 3500;
        }}
        onWheel={() => {
          pauseUntilRef.current = Date.now() + 3500;
        }}
      >
        {displayedGifts.map((gift) => (
          <div
            className="gift-slider__item"
            key={gift.id}
          >
            <GiftCard gift={gift} />
          </div>
        ))}
      </div>
    </div>
  );
}
