import { useEffect, useRef, useState } from "react";

import { Home, Send, UserRound, Headset } from "lucide-react";

import "./BottomNavigation.css";

import { openTelegramUrl } from "../../../../telegram/links";

interface BottomNavigationProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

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

const TRANSITION_DURATION = 650;

export default function BottomNavigation({
  currentPath,
  onNavigate,
}: BottomNavigationProps) {
  const activeItem = currentPath === "/profile" ? "profile" : "home";

  const [transitioningItem, setTransitioningItem] = useState<string | null>(
    null,
  );

  const transitionTimer = useRef<number | null>(null);

  const displayedItem = transitioningItem ?? activeItem;

  const activeIndex = navigationItems.findIndex(
    (item) => item.id === displayedItem,
  );

  useEffect(() => {
    return () => {
      if (transitionTimer.current !== null) {
        window.clearTimeout(transitionTimer.current);
      }
    };
  }, []);

  const handleNavigation = (id: string) => {
    if (id === "support") {
      openTelegramUrl("https://t.me/mikealson_og");
      return;
    }

    if (id === "telegram") {
      return;
    }

    if (transitionTimer.current !== null) {
      return;
    }

    if (id === activeItem && id !== "home") {
      return;
    }

    setTransitioningItem(id);

    transitionTimer.current = window.setTimeout(() => {
      transitionTimer.current = null;

      if (id === "home") {
        if (currentPath !== "/") {
          onNavigate("/");
          setTransitioningItem(null);
          return;
        }

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });

        setTransitioningItem(null);
        return;
      }

      if (id === "profile" && currentPath !== "/profile") {
        onNavigate("/profile");
        setTransitioningItem(null);
      }
    }, TRANSITION_DURATION);
  };

  return (
    <nav
      className="bottom-navigation"
      aria-label="منوی اصلی"
      style={
        {
          "--active-index": activeIndex,
        } as React.CSSProperties
      }
    >
      <div className="bottom-navigation__glow" />

      <div className="bottom-navigation__indicator" aria-hidden="true" />

      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive = displayedItem === item.id;
        const isComing = item.status === "coming";
        const isTransitioning = transitioningItem === item.id;

        return (
          <button
            key={item.id}
            type="button"
            className={[
              "bottom-navigation__item",
              isActive ? "is-active" : "",
              isComing ? "is-coming" : "",
              isTransitioning ? "is-transitioning" : "",
            ].join(" ")}
            onClick={() => handleNavigation(item.id)}
            aria-current={activeItem === item.id ? "page" : undefined}
            aria-label={isComing ? `${item.label}، در حال توسعه` : item.label}
            disabled={transitioningItem !== null || isComing}
          >
            <span className="bottom-navigation__icon">
              <Icon size={21} strokeWidth={1.8} />
            </span>

            {isComing ? (
              <span className="bottom-navigation__status">در حال توسعه</span>
            ) : (
              <span className="bottom-navigation__label">{item.label}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
