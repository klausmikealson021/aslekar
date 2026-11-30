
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

  const [telegramUser, setTelegramUser] =
    useState<TelegramAuthUser | null>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);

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

          console.info(
            "[Original Net] Telegram authentication successful."
          );
        }
      })
      .catch((error) => {
        console.error(
          "[Original Net] Authentication error:",
          error
        );
      });
  }, []);

  const currentPath = window.location.pathname;

  let currentPage;

  if (currentPath === "/regular-gifts") {
    currentPage = <AllRegularGiftsPage />;
  } else if (currentPath === "/collectible-gifts") {
    currentPage = <AllCollectibleGiftsPage />;
  } else if (currentPath === "/profile") {
  currentPage = <OriginalNetProfile sessionId={sessionId} />;
  } else {
    currentPage = (
      <HomePage
        telegramUser={telegramUser}
        sessionId={sessionId}
      />
    );
  }

  return (
    <div className="app-shell" style={{ paddingBottom: "110px" }}>
      {currentPage}

      <BottomNavigation />
    </div>
  );
}

export default App;
