
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  Gem,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

import "./AllCollectibleGiftsPage.css";

type GiftItem = {
  id: number;
  name: string;
  number: string;
  model: string;
  pattern: string;
  backdrop: string;
  price: string;
  rarity: string;
  art: string;
  accent: string;
};

const DEMO_GIFTS: GiftItem[] = [
  {
    id: 1,
    name: "Resistance Dog",
    number: "7079",
    model: "Amethyst",
    pattern: "Oxen of Fire",
    backdrop: "Black",
    price: "547 TON",
    rarity: "Legendary",
    art: "dog",
    accent: "violet",
  },
  {
    id: 2,
    name: "Plush Pepe",
    number: "1842",
    model: "Golden",
    pattern: "Royal",
    backdrop: "Onyx",
    price: "320 TON",
    rarity: "Epic",
    art: "pepe",
    accent: "gold",
  },
  {
    id: 3,
    name: "Durov's Cap",
    number: "921",
    model: "Midnight",
    pattern: "Shadow",
    backdrop: "Black",
    price: "185 TON",
    rarity: "Rare",
    art: "cap",
    accent: "blue",
  },
  {
    id: 4,
    name: "Vintage Cigar",
    number: "3156",
    model: "Bronze",
    pattern: "Classic",
    backdrop: "Graphite",
    price: "96 TON",
    rarity: "Uncommon",
    art: "cigar",
    accent: "copper",
  },
  {
    id: 5,
    name: "Toy Bear",
    number: "502",
    model: "Rose Gold",
    pattern: "Soft Touch",
    backdrop: "Black",
    price: "210 TON",
    rarity: "Epic",
    art: "bear",
    accent: "rose",
  },
  {
    id: 6,
    name: "Magic Potion",
    number: "7741",
    model: "Emerald",
    pattern: "Mystic",
    backdrop: "Night",
    price: "128 TON",
    rarity: "Rare",
    art: "potion",
    accent: "green",
  },
];

type FilterType = "all" | "black";

export default function AllCollectibleGiftsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState("featured");

  const gifts = useMemo(() => {
    let result = DEMO_GIFTS.filter((gift) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        gift.name.toLowerCase().includes(query) ||
        gift.number.includes(query) ||
        gift.model.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" || gift.backdrop === "Black";

      return matchesSearch && matchesFilter;
    });

    if (sort === "price-low") {
      result = [...result].sort(
        (a, b) =>
          Number(a.price.split(" ")[0]) -
          Number(b.price.split(" ")[0]),
      );
    }

    if (sort === "price-high") {
      result = [...result].sort(
        (a, b) =>
          Number(b.price.split(" ")[0]) -
          Number(a.price.split(" ")[0]),
      );
    }

    return result;
  }, [search, filter, sort]);

  return (
    <main className="all-collectible">
      <div className="all-collectible__ambient" />

      <header className="all-collectible__topbar">
        <button
          className="all-collectible__back"
          onClick={() => {
            window.location.href = "/";
          }}
          aria-label="بازگشت به صفحه اصلی"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="all-collectible__brand">
          <span className="all-collectible__brand-mark">
            <Gem size={17} />
          </span>
          <span>ORIGINAL NET</span>
        </div>

        <span className="all-collectible__edition">
          COLLECTOR'S MARKET
        </span>
      </header>

      <section className="all-collectible__hero">
        <div className="all-collectible__hero-copy">
          <span className="all-collectible__eyebrow">
            <Sparkles size={13} />
            THE DIGITAL COLLECTIBLES
          </span>

          <h1>
            Beyond
            <br />
            <span>Ordinary.</span>
          </h1>

          <p>
            دنیایی از دارایی‌های دیجیتال کمیاب؛
            هر شماره، یک داستان و هر ویژگی، یک امضا.
          </p>

          <div className="all-collectible__hero-meta">
            <span>
              <strong>{DEMO_GIFTS.length.toString().padStart(2, "0")}</strong>
              <small>DEMO ITEMS</small>
            </span>
            <i />
            <span>
              <strong>01</strong>
              <small>CURATED COLLECTION</small>
            </span>
          </div>
        </div>

        <div className="all-collectible__hero-art">
          <div className="all-collectible__orbit all-collectible__orbit--one" />
          <div className="all-collectible__orbit all-collectible__orbit--two" />
          <div className="all-collectible__hero-gem">
            <Gem size={76} strokeWidth={0.8} />
          </div>
          <span className="all-collectible__hero-art-label">
            UNIQUE
            <br />
            BY DESIGN
          </span>
          <span className="all-collectible__hero-art-number">
            001 / ON
          </span>
        </div>
      </section>

      <section className="all-collectible__market">
        <div className="all-collectible__section-heading">
          <div>
            <span className="all-collectible__eyebrow">
              EXPLORE THE COLLECTION
            </span>
            <h2>بازار گیفت‌های کلکسیونی</h2>
          </div>

          <span className="all-collectible__live">
            <i />
            MARKET
          </span>
        </div>

        <div className="all-collectible__toolbar">
          <label className="all-collectible__search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجوی نام، شماره یا مدل گیفت..."
            />
          </label>

          <label className="all-collectible__sort">
            <SlidersHorizontal size={16} />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="مرتب‌سازی گیفت‌ها"
            >
              <option value="featured">پیشنهادی</option>
              <option value="price-low">ارزان‌ترین</option>
              <option value="price-high">گران‌ترین</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>

        <div className="all-collectible__filters">
          <button
            className={filter === "all" ? "is-active" : ""}
            onClick={() => setFilter("all")}
          >
            همه گیفت‌ها
            <span>{DEMO_GIFTS.length}</span>
          </button>

          <button
            className={filter === "black" ? "is-active" : ""}
            onClick={() => setFilter("black")}
          >
            Black Backdrop
          </button>
        </div>

        <div className="all-collectible__results">
          <span>COLLECTION ITEMS</span>
          <strong>{gifts.length.toString().padStart(2, "0")} RESULTS</strong>
        </div>

        <div className="all-collectible__grid">
          {gifts.map((gift) => (
            <article
              className={`collector-card collector-card--${gift.accent}`}
              key={gift.id}
            >
              <div className="collector-card__visual">
                <div className="collector-card__visual-noise" />
                <span className="collector-card__serial">
                  #{gift.number}
                </span>

                <div
                  className={`collector-card__artifact collector-card__artifact--${gift.art}`}
                  aria-hidden="true"
                >
                  {gift.art === "dog" && "◈"}
                  {gift.art === "pepe" && "♛"}
                  {gift.art === "cap" && "⌂"}
                  {gift.art === "cigar" && "◇"}
                  {gift.art === "bear" && "♧"}
                  {gift.art === "potion" && "✧"}
                </div>

                <span className="collector-card__rarity">
                  {gift.rarity}
                </span>

                <span className="collector-card__visual-caption">
                  ORIGINAL NET
                  <small>DIGITAL ARTIFACT</small>
                </span>
              </div>

              <div className="collector-card__content">
                <div className="collector-card__title-row">
                  <div>
                    <span className="collector-card__type">
                      COLLECTIBLE GIFT
                    </span>
                    <h3>{gift.name}</h3>
                  </div>
                  <span className="collector-card__number">
                    #{gift.number}
                  </span>
                </div>

                <div className="collector-card__attributes">
                  <div>
                    <span>MODEL</span>
                    <strong>{gift.model}</strong>
                  </div>
                  <div>
                    <span>PATTERN</span>
                    <strong>{gift.pattern}</strong>
                  </div>
                  <div>
                    <span>BACKDROP</span>
                    <strong>{gift.backdrop}</strong>
                  </div>
                </div>

                <div className="collector-card__footer">
                  <div>
                    <span>ASKING PRICE</span>
                    <strong>{gift.price}</strong>
                  </div>
                  <button
                    type="button"
                    aria-label={`مشاهده ${gift.name}`}
                    onClick={() => {
                      window.alert(
                        "این کارت فعلاً نمایشی است و جزئیات آن در مرحله بعدی فعال می‌شود.",
                      );
                    }}
                  >
                    <ArrowLeft size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {gifts.length === 0 && (
          <div className="all-collectible__empty">
            <Gem size={30} />
            <strong>گیفتی پیدا نشد</strong>
            <span>عبارت جستجو یا فیلتر انتخابی را تغییر بده.</span>
          </div>
        )}

        <p className="all-collectible__demo-note">
          اطلاعات و قیمت‌های این صفحه در حال حاضر نمایشی هستند.
        </p>
      </section>

      <footer className="all-collectible__footer">
        <span>ORIGINAL NET</span>
        <span>COLLECT THE EXTRAORDINARY.</span>
      </footer>
    </main>
  );
}
