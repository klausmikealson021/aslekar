
import { useEffect, useRef, useState } from "react";
import "./HeroSlider.css";

// خواندن خودکار تصاویر از پوشه Hiro
const imageModules = import.meta.glob<string>(
  "../../../../../../../assets/images/home/hiro/*.{avif,gif,jpg,jpeg,png,webp}",
  {
    eager: true,
    query: "?url",
    import: "default",
  }
);

// مرتب‌سازی طبیعی نام فایل‌ها؛ بدون وابستگی به اسم خاص
const slides = Object.entries(imageModules)
  .sort(([a], [b]) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
  )
  .map(([path, src]) => ({
    id: path,
    src,
  }));

export default function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState("1 / 1");
  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef<number | null>(null);

  const totalSlides = slides.length;

  // رفتن به اسلاید بعدی
  const nextSlide = () => {
    setActiveIndex((current) => (current + 1) % totalSlides);
  };

  // رفتن به اسلاید قبلی
  const previousSlide = () => {
    setActiveIndex(
      (current) => (current - 1 + totalSlides) % totalSlides
    );
  };

  // حرکت خودکار اسلایدر
  useEffect(() => {
    if (totalSlides <= 1 || isDragging) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % totalSlides);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [totalSlides, isDragging]);

  // تشخیص شروع حرکت انگشت یا ماوس
  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    dragStartX.current = event.clientX;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  // تشخیص پایان حرکت و تغییر اسلاید
  const handlePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (dragStartX.current === null) return;

    const distance = event.clientX - dragStartX.current;

    if (Math.abs(distance) > 45) {
      if (distance < 0) {
        nextSlide();
      } else {
        previousSlide();
      }
    }

    dragStartX.current = null;
    setIsDragging(false);
  };

  const handlePointerCancel = () => {
    dragStartX.current = null;
    setIsDragging(false);
  };

  // اگر تصویری در پوشه وجود نداشته باشد
  if (totalSlides === 0) {
    return (
      <section className="hero-slider hero-slider--empty">
        <div className="hero-slider__empty-content">
          <span>ORIGINAL NET</span>
          <p>تصویری برای نمایش وجود ندارد</p>
        </div>
      </section>
    );
  }

  return (
    <section className="hero-slider">
      <div
        className={`hero-slider__viewport ${
          isDragging ? "is-dragging" : ""
        }`}
        style={{ aspectRatio }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handlePointerCancel}
        role="region"
        aria-label="اسلایدر تصاویر اصلی"
        aria-roledescription="carousel"
      >
        <div
          className="hero-slider__track"
          style={{
            transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
          }}
        >
          {slides.map((slide, index) => (
            <div
              className={`hero-slider__slide ${
                index === activeIndex ? "is-active" : ""
              }`}
              key={slide.id}
              aria-hidden={index !== activeIndex}
            >
              <img
                className="hero-slider__image"
                src={slide.src}
                alt={`بنر شماره ${index + 1}`}
                draggable={false}
                loading={index === 0 ? "eager" : "lazy"}
                onLoad={(event) => {
                  if (index === activeIndex) {
                    const image = event.currentTarget;

                    if (image.naturalWidth && image.naturalHeight) {
                      setAspectRatio(
                        `${image.naturalWidth} / ${image.naturalHeight}`
                      );
                    }
                  }
                }}
              />
            </div>
          ))}
        </div>

        {totalSlides > 1 && (
          <>
            <button
              className="hero-slider__arrow hero-slider__arrow--previous"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                previousSlide();
              }}
              aria-label="اسلاید قبلی"
            >
              ‹
            </button>

            <button
              className="hero-slider__arrow hero-slider__arrow--next"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                nextSlide();
              }}
              aria-label="اسلاید بعدی"
            >
              ›
            </button>

            <div className="hero-slider__pagination">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`hero-slider__dot ${
                    index === activeIndex ? "is-active" : ""
                  }`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`نمایش اسلاید ${index + 1}`}
                  aria-current={
                    index === activeIndex ? "true" : undefined
                  }
                />
              ))}
            </div>

            <div className="hero-slider__counter">
              <span>{String(activeIndex + 1).padStart(2, "0")}</span>
              <span className="hero-slider__counter-divider">/</span>
              <span>{String(totalSlides).padStart(2, "0")}</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
