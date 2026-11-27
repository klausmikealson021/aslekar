
import "./UsernameSectionHeader.css";

interface UsernameSectionHeaderProps {
  onViewAll?: () => void;
}

export default function UsernameSectionHeader({
  onViewAll,
}: UsernameSectionHeaderProps) {
  return (
    <div className="username-section-header">
      <div className="username-section-header__content">
        <span className="username-section-header__eyebrow">
          TELEGRAM MARKETPLACE
        </span>

        <h2 className="username-section-header__title">
          یوزرنیم‌های کلکسیونی
        </h2>

        <p className="username-section-header__description">
          مجموعه‌ای از شناسه‌های خاص تلگرام
        </p>
      </div>

      <button
        type="button"
        className="username-section-header__view-all"
        onClick={onViewAll}
        disabled={!onViewAll}
      >
        مشاهده همه
        <span aria-hidden="true">←</span>
      </button>
    </div>
  );
}
