
import { useEffect, useRef, useState } from "react";

import HomePage from "./pages/Home/HomePage";
import AllRegularGiftsPage from "./pages/Home/components/RegularGifts/pages/AllRegularGiftsPage";
import AllCollectibleGiftsPage from "./pages/Home/components/CollectibleGifts/pages/AllCollectibleGiftsPage";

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

  if (currentPath === "/regular-gifts") {
    return <AllRegularGiftsPage />;
  }

  if (currentPath === "/collectible-gifts") {
    return <AllCollectibleGiftsPage />;
  }

  return (
    <HomePage
      telegramUser={telegramUser}
      sessionId={sessionId}
    />
  );
}

export default App;
