
import "./GiftSectionHeader.css";

type GiftSectionHeaderProps = {
  title?: string;
  subtitle?: string;
  onViewAll?: () => void;
};

export default function GiftSectionHeader({
  title = "گیفت‌های معمولی تلگرام",
  subtitle = "TELEGRAM REGULAR GIFTS",
  onViewAll,
}: GiftSectionHeaderProps) {
  return (
    <header className="gift-section-header">
      <div className="gift-section-header__titles">
        <span className="gift-section-header__subtitle">
          {subtitle}
        </span>

        <h2 className="gift-section-header__title">
          {title}
        </h2>
      </div>

      <button
        type="button"
        className="gift-section-header__view-all"
        onClick={onViewAll}
        disabled={!onViewAll}
      >
        مشاهده همه
      </button>
    </header>
  );
}
