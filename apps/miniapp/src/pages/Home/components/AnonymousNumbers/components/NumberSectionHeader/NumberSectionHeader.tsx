
interface NumberSectionHeaderProps {
  onViewAll?: () => void;
}

export default function NumberSectionHeader({
  onViewAll,
}: NumberSectionHeaderProps) {
  return (
    <div className="number-section-header">
      <div className="number-section-header__content">
        <span className="number-section-header__eyebrow">
          TELEGRAM ANONYMOUS NUMBERS
        </span>

        <h2 className="number-section-header__title">
          شماره‌های ناشناس تلگرام
        </h2>

        <p className="number-section-header__description">
          شماره‌های اختصاصی +888 برای مالکیت و استفاده در تلگرام
        </p>
      </div>

      <button
        type="button"
        className="number-section-header__view-all"
        onClick={onViewAll}
        disabled={!onViewAll}
      >
        مشاهده همه
        <span aria-hidden="true">←</span>
      </button>
    </div>
  );
}
