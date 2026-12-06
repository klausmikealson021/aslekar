import GiftCard from "../components/GiftCard/GiftCard";
import useRegularGifts from "../useRegularGifts";
import "./AllRegularGiftsPage.css";

interface AllRegularGiftsPageProps {
  sessionId: string | null;
  onNavigate: (path: string) => void;
}

export default function AllRegularGiftsPage({
  sessionId,
  onNavigate,
}: AllRegularGiftsPageProps) {
  const gifts = useRegularGifts();

  return (
    <main className="all-regular-gifts">
      <header className="all-regular-gifts__header">
        <button
          type="button"
          className="all-regular-gifts__back"
          onClick={() => onNavigate("/")}
        >
          بازگشت
        </button>

        <div className="all-regular-gifts__titles">
          <span>TELEGRAM REGULAR GIFTS</span>
          <h1>تمام گیفت‌های معمولی</h1>
          <p>مشاهده و بررسی همه گیفت‌های موجود</p>
        </div>

        <div className="all-regular-gifts__count">
          {gifts.length.toLocaleString("fa-IR")} گیفت
        </div>
      </header>

      <section className="all-regular-gifts__grid">
        {gifts.map((gift) => (
          <div className="all-regular-gifts__item" key={gift.id}>
            <GiftCard gift={gift} sessionId={sessionId} />
          </div>
        ))}
      </section>
    </main>
  );
}
