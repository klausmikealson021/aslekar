
import GiftSectionHeader from "./components/GiftSectionHeader/GiftSectionHeader";
import GiftSlider from "./components/GiftSlider/GiftSlider";
import type { RegularGift } from "./components/GiftCard/GiftCard";
import { regularGifts } from "./data/regularGifts.data";
import "./RegularGifts.css";

type RegularGiftsProps = {
  gifts?: RegularGift[];
  loading?: boolean;
  error?: boolean;
  onViewAll?: () => void;
};

export default function RegularGifts({
  gifts = regularGifts,
  loading = false,
  error = false,
  onViewAll,
}: RegularGiftsProps) {
  return (
    <section className="regular-gifts">
      <GiftSectionHeader onViewAll={onViewAll} />

      <GiftSlider
        gifts={gifts}
        loading={loading}
        error={error}
      />
    </section>
  );
}
