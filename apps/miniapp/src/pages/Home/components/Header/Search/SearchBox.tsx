
import { useEffect } from "react";
import { Search, X, Sparkles } from "lucide-react";
import "./SearchBox.css";

interface SearchBoxProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchBox({
  isOpen,
  onClose,
}: SearchBoxProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="search-popup-backdrop"
      onClick={onClose}
    >
      <section
        className="search-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-popup-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="search-popup__close"
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره"
          autoFocus
        >
          <X size={19} />
        </button>

        <div className="search-popup__icon">
          <Search size={29} strokeWidth={1.7} />
          <span className="search-popup__icon-decoration">
            <Sparkles size={15} />
          </span>
        </div>

        <div className="search-popup__content">
          <span className="search-popup__eyebrow">
            ORIGINAL NET / SEARCH
          </span>

          <h2 id="search-popup-title">
            جست‌وجوی محصولات
          </h2>

          <div className="search-popup__status">
            <span className="search-popup__status-dot" />
            در حال توسعه
          </div>

          <p className="search-popup__description">
            در حال آماده‌سازی یک تجربه جست‌وجوی سریع و هوشمند هستیم.
            به‌زودی می‌توانید محصولات موردنظرتان را راحت‌تر پیدا کنید.
          </p>
        </div>

        <div className="search-popup__footer">
          <span>COMING SOON</span>

          <button
            type="button"
            onClick={onClose}
          >
            متوجه شدم
          </button>
        </div>
      </section>
    </div>
  );
}
