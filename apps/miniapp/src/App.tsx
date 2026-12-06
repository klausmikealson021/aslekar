import { useEffect, useRef, useState } from "react";

import HomePage from "./pages/Home/HomePage";
import AllRegularGiftsPage from "./pages/Home/components/RegularGifts/pages/AllRegularGiftsPage";
import AllCollectibleGiftsPage from "./pages/Home/components/CollectibleGifts/pages/AllCollectibleGiftsPage";
import OriginalNetProfile from "./pages/Profile/ProfilePage";
import BottomNavigation from "./pages/Home/components/BottomNavigation/BottomNavigation";

import { authenticateWithTelegram } from "./telegram/auth";
import type { TelegramAuthUser } from "./telegram/auth";

function App() {
  const authStarted = useRef(false);

  const [telegramUser, setTelegramUser] = useState<TelegramAuthUser | null>(
    null,
  );

  const [sessionId, setSessionId] = useState<string | null>(null);

  const [currentPath, setCurrentPath] = useState(
    () => window.location.pathname,
  );

  // احراز هویت فقط یک بار هنگام شروع برنامه
  useEffect(() => {
    if (authStarted.current) {
      return;
    }

    authStarted.current = true;

    authenticateWithTelegram()
      .then((result) => {
        if (result) {
          setTelegramUser(result.user);
          setSessionId(result.sessionId);

          console.info("[Original Net] Telegram authentication successful.");
        }
      })
      .catch((error) => {
        console.error("[Original Net] Authentication error:", error);
      });
  }, []);

  // تغییر مسیر داخلی، بدون بارگذاری مجدد صفحه
  const navigate = (path: string) => {
    if (path === currentPath) {
      return;
    }

    window.history.pushState({}, "", path);
    setCurrentPath(path);
  };

  // پشتیبانی از دکمه بازگشت مرورگر
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  let currentPage;

  if (currentPath === "/regular-gifts") {
    currentPage = (
      <AllRegularGiftsPage sessionId={sessionId} onNavigate={navigate} />
    );
  } else if (currentPath === "/collectible-gifts") {
    currentPage = <AllCollectibleGiftsPage onNavigate={navigate} />;
  } else if (currentPath === "/profile") {
    currentPage = <OriginalNetProfile sessionId={sessionId} />;
  } else {
    currentPage = (
      <HomePage
        telegramUser={telegramUser}
        sessionId={sessionId}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="app-shell">
      {currentPage}

      <BottomNavigation currentPath={currentPath} onNavigate={navigate} />
    </div>
  );
}

export default App;
