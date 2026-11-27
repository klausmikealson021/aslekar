
import type { CollectibleGift } from "./types/collectibleGift.types";

import CollectibleGiftsHeader from "./components/CollectibleGiftsHeader/CollectibleGiftsHeader";
import CollectibleGiftSlider from "./components/CollectibleGiftSlider/CollectibleGiftSlider";
import CollectibleGiftCard from "./components/CollectibleGiftCard/CollectibleGiftCard";

import "./CollectibleGifts.css";

interface CollectibleGiftsProps {
  gifts?: CollectibleGift[];
  loading?: boolean;
  error?: string | null;
  onViewAll?: () => void;
}

export default function CollectibleGifts({
  gifts = [],
  loading = false,
  error = null,
  onViewAll,
}: CollectibleGiftsProps) {
  return (
    <section className="collectible-gifts">
      <CollectibleGiftsHeader onViewAll={onViewAll} />

      {loading ? (
        <div className="collectible-gifts__message">
          در حال دریافت گیفت‌ها...
        </div>
      ) : error ? (
        <div className="collectible-gifts__message collectible-gifts__message--error">
          دریافت اطلاعات گیفت‌ها با مشکل مواجه شد.
        </div>
      ) : gifts.length === 0 ? (
        <div className="collectible-gifts__message">
          در حال حاضر گیفت کلکسیونی برای نمایش وجود ندارد.
        </div>
      ) : (
        <CollectibleGiftSlider>
          {gifts.slice(0, 6).map((gift) => (
            <CollectibleGiftCard
              key={gift.id}
              gift={gift}
            />
          ))}
        </CollectibleGiftSlider>
      )}
    </section>
  );
}
