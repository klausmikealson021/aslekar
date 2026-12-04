import SearchBox from "./Search/SearchBox";

import "./Header.css";
import headerLogo from "../../../../../../../assets/images/LOGO HEDER/ON-LOGO-HED1.png";

import { useState } from "react";
import type { TelegramAuthUser } from "../../../../telegram/auth";

import {
  Wallet,
  UserRound,
  ShoppingCart,
  Menu,
  Search,
  X,
  ChevronLeft,
} from "lucide-react";

type HeaderPanel = "cart" | null;

interface HeaderProps {
  telegramUser: TelegramAuthUser | null;
  onComingSoon: () => void;
}

const menuItems = [
  "صفحه اصلی",
  "خدمات تلگرام",
  "بازار کلکسیونی",
  "اکسپلور",
  "قوانین و راهنما",
  "پشتیبانی",
  "درباره ORIGINAL NET",
];

export default function Header({ telegramUser, onComingSoon }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<HeaderPanel>(null);
  const [avatarError, setAvatarError] = useState(false);

  const panelTitles = {
    cart: "سبد خرید",
  };

  const displayName =
    telegramUser?.firstName || telegramUser?.username || "مهمان";

  const username = telegramUser?.username
    ? `@${telegramUser.username}`
    : "حساب تلگرام";

  const showAvatar = Boolean(telegramUser?.photoUrl) && !avatarError;

  const openPanel = (panel: HeaderPanel) => {
    setActivePanel(panel);
    setMenuOpen(false);
    setSearchOpen(false);
  };

  const toggleSearch = () => {
    setSearchOpen((current) => !current);
    setMenuOpen(false);
    setActivePanel(null);
  };

  const toggleMenu = () => {
    setMenuOpen((current) => !current);
    setSearchOpen(false);
    setActivePanel(null);
  };

  return (
    <header className="site-header">
      {/* ردیف اول: لوگو و پروفایل */}
      <div className="header-top-row">
        <button
          className="brand-button"
          aria-label="صفحه اصلی ORIGINAL NET"
          onClick={() => {
            setActivePanel(null);
            setMenuOpen(false);
            setSearchOpen(false);
          }}
        >
          <img className="header-logo" src={headerLogo} alt="ORIGINAL NET" />
        </button>

        <div className="header-profile">
          <span className="header-profile-avatar">
            {showAvatar ? (
              <img
                src={telegramUser!.photoUrl}
                alt={displayName}
                onError={() => setAvatarError(true)}
              />
            ) : (
              <UserRound size={19} />
            )}
          </span>

          <span className="profile-details">
            <span className="profile-name">{displayName}</span>
            <span className="profile-caption">{username}</span>
          </span>
        </div>
      </div>

      {/* ردیف دوم: ابزارهای فروشگاه */}
      <div className="header-bottom-row">
        <button
          className="header-icon-button"
          aria-label="کیف پول"
          onClick={() => {
            setMenuOpen(false);
            setSearchOpen(false);
            setActivePanel(null);
            onComingSoon();
          }}
        >
          <Wallet />
        </button>

        <button
          className="header-icon-button"
          aria-label="سبد خرید"
          onClick={() => {
            setMenuOpen(false);
            setSearchOpen(false);
            setActivePanel(null);
            onComingSoon();
          }}
        >
          <ShoppingCart />
        </button>

        <button
          className={`header-icon-button ${searchOpen ? "is-active" : ""}`}
          aria-label={searchOpen ? "بستن جستجو" : "جستجو"}
          aria-expanded={searchOpen}
          onClick={toggleSearch}
        >
          {searchOpen ? <X /> : <Search />}
        </button>

        <button
          className={`header-icon-button header-menu-disabled ${menuOpen ? "is-active" : ""}`}
          aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={menuOpen}
          onClick={toggleMenu}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* بخش جستجو */}
      <SearchBox isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* منوی اصلی */}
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

      {/* پنل‌های موقت */}
      {activePanel && (
        <div className="header-info-panel">
          <span>{panelTitles[activePanel]}</span>
          <span>این بخش در مراحل بعدی توسعه فعال می‌شود.</span>

          <button aria-label="بستن" onClick={() => setActivePanel(null)}>
            <X size={16} />
          </button>
        </div>
      )}
    </header>
  );
}
