import { useEffect } from "react";
import { X, Sparkles } from "lucide-react";
import "./ComingSoonPopup.css";

interface ComingSoonPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ComingSoonPopup({
  isOpen,
  onClose,
}: ComingSoonPopupProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="coming-soon-backdrop" onClick={onClose}>
      <section
        className="coming-soon-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="coming-soon-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="coming-soon-popup__close"
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره"
        >
          <X size={19} />
        </button>

        <div className="coming-soon-popup__icon">
          <Sparkles size={28} />
        </div>

        <div className="coming-soon-popup__content">
          <span className="coming-soon-popup__eyebrow">
            ORIGINAL NET / COMING SOON
          </span>

          <h2 id="coming-soon-title">این قابلیت در حال توسعه است</h2>

          <div className="coming-soon-popup__status">
            <span />
            به‌زودی فعال می‌شود
          </div>

          <p>
            تیم Original Net در حال آماده‌سازی این بخش است. به‌زودی می‌توانید از
            این قابلیت استفاده کنید.
          </p>
        </div>

        <div className="coming-soon-popup__footer">
          <span>ORIGINAL NET</span>

          <button type="button" onClick={onClose}>
            متوجه شدم
          </button>
        </div>
      </section>
    </div>
  );
}
