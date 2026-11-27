import "./Header.css";
import headerLogo from "../../../../../../../assets/images/LOGO HEDER/ON-LOGO-HED1.png";

import { useState } from "react";
import {
  Wallet,
  UserRound,
  ShoppingCart,
  Menu,
  Search,
  X,
  ChevronLeft,
} from "lucide-react";

type HeaderPanel = "wallet" | "profile" | "cart" | null;

const menuItems = [
  "صفحه اصلی",
  "خدمات تلگرام",
  "بازار کلکسیونی",
  "اکسپلور",
  "قوانین و راهنما",
  "پشتیبانی",
  "درباره ORIGINAL NET",
];

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activePanel, setActivePanel] = useState<HeaderPanel>(null);

  const panelTitles = {
    wallet: "کیف پول",
    profile: "حساب کاربری",
    cart: "سبد خرید",
  };

  const openPanel = (panel: HeaderPanel) => {
    setActivePanel(panel);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="header-main">
        <button
          className="brand-button"
          aria-label="صفحه اصلی ORIGINAL NET"
          onClick={() => setActivePanel(null)}
        >
          <img
            className="header-logo"
            src={headerLogo}
            alt="ORIGINAL NET"
          />
        </button>

        <div className="header-actions">
          <button
            className="header-icon-button"
            aria-label="کیف پول"
            onClick={() => openPanel("wallet")}
          >
            <Wallet />
          </button>

          <button
            className="header-icon-button"
            aria-label="حساب کاربری"
            onClick={() => openPanel("profile")}
          >
            <UserRound />
          </button>

          <button
            className="header-icon-button"
            aria-label="سبد خرید"
            onClick={() => openPanel("cart")}
          >
            <ShoppingCart />
          </button>

          <span className="header-separator" />

          <button
            className={`header-icon-button ${menuOpen ? "is-active" : ""}`}
            aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(!menuOpen);
              setActivePanel(null);
            }}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <button
            className={`header-icon-button ${searchOpen ? "is-active" : ""}`}
            aria-label={searchOpen ? "بستن جستجو" : "جستجو"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen(!searchOpen);
              setSearchQuery("");
            }}
          >
            {searchOpen ? <X /> : <Search />}
          </button>
        </div>
      </div>

      <div className={`search-panel ${searchOpen ? "is-open" : ""}`}>
        <div className="search-field">
          <Search size={18} />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="جستجو در ORIGINAL NET..."
            aria-label="عبارت جستجو"
            tabIndex={searchOpen ? 0 : -1}
          />
          {searchQuery && (
            <button
              className="search-clear"
              aria-label="پاک کردن جستجو"
              onClick={() => setSearchQuery("")}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {menuOpen && (
        <>
          <button
            className="menu-backdrop"
            aria-label="بستن منو"
            onClick={() => setMenuOpen(false)}
          />

          <nav className="header-menu" aria-label="منوی اصلی">
            <div className="menu-heading">
              <span>منوی اصلی</span>
              <span className="menu-index">ON / 01</span>
            </div>

            {menuItems.map((item, index) => (
              <button
                className="menu-item"
                key={item}
                onClick={() => setMenuOpen(false)}
              >
                <span className="menu-item-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
                <ChevronLeft size={16} />
              </button>
            ))}

            <div className="menu-footer">
              ORIGINAL NET <span>© 2026</span>
            </div>
          </nav>
        </>
      )}

      {activePanel && (
        <div className="header-info-panel">
          <span>{panelTitles[activePanel]}</span>
          <span>این بخش در مراحل بعدی توسعه فعال می‌شود.</span>
          <button
            aria-label="بستن"
            onClick={() => setActivePanel(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </header>
  );
}
