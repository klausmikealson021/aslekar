import GiftSectionHeader from "./components/GiftSectionHeader/GiftSectionHeader";
import GiftSlider from "./components/GiftSlider/GiftSlider";
import type { RegularGift } from "./components/GiftCard/GiftCard";
import useRegularGifts from "./useRegularGifts";
import "./RegularGifts.css";

type RegularGiftsProps = {
  gifts?: RegularGift[];
  loading?: boolean;
  error?: boolean;
  sessionId: string | null;
  onViewAll?: () => void;
};

export default function RegularGifts({
  gifts,
  loading = false,
  error = false,
  sessionId,
  onViewAll,
}: RegularGiftsProps) {
  const databaseGifts = useRegularGifts(!gifts);
  const displayedGifts = gifts ?? databaseGifts;

  return (
    <section className="regular-gifts">
      <GiftSectionHeader onViewAll={onViewAll} />

      <GiftSlider
        gifts={displayedGifts}
        loading={loading}
        error={error}
        sessionId={sessionId}
      />
    </section>
  );
}
