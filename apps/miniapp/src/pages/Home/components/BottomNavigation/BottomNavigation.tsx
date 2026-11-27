
import { useState } from "react";
import {
  Home,
  Send,
  UserRound,
  Store,
  Compass,
} from "lucide-react";
import "./BottomNavigation.css";

const navigationItems = [
  {
    id: "home",
    label: "خانه",
    icon: Home,
    status: "active",
  },
  {
    id: "telegram",
    label: "تلگرام",
    icon: Send,
    status: "active",
  },
  {
    id: "profile",
    label: "پروفایل من",
    icon: UserRound,
    status: "active",
  },
  {
    id: "market",
    label: "مارکت",
    icon: Store,
    status: "coming",
  },
  {
    id: "explore",
    label: "اکسپلور",
    icon: Compass,
    status: "coming",
  },
];

export default function BottomNavigation() {
  const [activeItem, setActiveItem] = useState("home");

  const handleNavigation = (id: string, status: string) => {
    if (status !== "active") return;

    setActiveItem(id);

    // اتصال صفحات در مراحل بعدی توسعه انجام می‌شود.
  };

  return (
    <nav className="bottom-navigation" aria-label="منوی اصلی">
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeItem === item.id;
        const isComing = item.status === "coming";

        return (
          <button
            key={item.id}
            type="button"
            className={[
              "bottom-navigation__item",
              isActive ? "is-active" : "",
              isComing ? "is-coming" : "",
            ].join(" ")}
            onClick={() => handleNavigation(item.id, item.status)}
            aria-current={isActive ? "page" : undefined}
            aria-disabled={isComing}
          >
            <span className="bottom-navigation__icon">
              <Icon size={20} strokeWidth={1.7} />
            </span>

            <span className="bottom-navigation__label">
              {item.label}
            </span>

            {isComing && (
              <span className="bottom-navigation__status">
                به‌زودی
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
