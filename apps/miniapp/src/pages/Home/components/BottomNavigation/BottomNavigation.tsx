
import {
  Home,
  Send,
  UserRound,
  Headset,
} from "lucide-react";

import "./BottomNavigation.css";

const navigationItems = [
  {
    id: "home",
    label: "خانه",
    icon: Home,
  },
  {
    id: "telegram",
    label: "تلگرام",
    icon: Send,
    status: "coming",
  },
  {
    id: "profile",
    label: "پروفایل من",
    icon: UserRound,
  },
  {
    id: "support",
    label: "پشتیبانی",
    icon: Headset,
  },
];

export default function BottomNavigation() {
  const currentPath = window.location.pathname;

  const activeItem =
    currentPath === "/profile" ? "profile" : "home";

  const handleNavigation = (id: string) => {
    if (id === "telegram" || id === "support") {
      return;
    }

    if (id === "home") {
      if (currentPath !== "/") {
        window.location.href = "/";
        return;
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    if (id === "profile" && currentPath !== "/profile") {
      window.location.href = "/profile";
    }
  };

  return (
    <nav className="bottom-navigation" aria-label="منوی اصلی">
      <div className="bottom-navigation__glow" />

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
            onClick={() => handleNavigation(item.id)}
            aria-current={isActive ? "page" : undefined}
            aria-label={
              isComing ? `${item.label}، در حال توسعه` : item.label
            }
          >
            <span className="bottom-navigation__indicator" />

            <span className="bottom-navigation__icon">
              <Icon size={21} strokeWidth={1.8} />
            </span>

            {isComing ? (
              <span className="bottom-navigation__status">
                در حال توسعه
              </span>
            ) : (
              <span className="bottom-navigation__label">
                {item.label}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
