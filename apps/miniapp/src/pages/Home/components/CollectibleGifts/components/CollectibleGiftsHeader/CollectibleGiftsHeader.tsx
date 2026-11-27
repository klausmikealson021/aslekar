
import { ArrowLeft, Gem } from "lucide-react";
import "./CollectibleGiftsHeader.css";

interface CollectibleGiftsHeaderProps {
  onViewAll?: () => void;
}

export default function CollectibleGiftsHeader({
  onViewAll,
}: CollectibleGiftsHeaderProps) {
  return (
    <header className="collectible-gifts-header">
      <div className="collectible-gifts-header__info">
        <div className="collectible-gifts-header__icon">
          <Gem size={19} strokeWidth={1.7} />
        </div>

        <div className="collectible-gifts-header__titles">
          <span className="collectible-gifts-header__english">
            COLLECTIBLE GIFTS
          </span>

          <h2 className="collectible-gifts-header__persian">
            گیفت‌های کلکسیونی
          </h2>
        </div>
      </div>

      <button
        type="button"
        className="collectible-gifts-header__view-all"
        onClick={onViewAll}
      >
        <span>مشاهده همه</span>
        <ArrowLeft size={15} />
      </button>
    </header>
  );
}
