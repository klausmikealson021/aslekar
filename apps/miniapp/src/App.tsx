
import { useEffect, useRef } from "react";

import HomePage from "./pages/Home/HomePage";
import AllRegularGiftsPage from "./pages/Home/components/RegularGifts/pages/AllRegularGiftsPage";
import AllCollectibleGiftsPage from "./pages/Home/components/CollectibleGifts/pages/AllCollectibleGiftsPage";

import { authenticateWithTelegram } from "./telegram/auth";

function App() {
  const authStarted = useRef(false);

  useEffect(() => {
    if (authStarted.current) {
      return;
    }

    authStarted.current = true;

    authenticateWithTelegram()
      .then((result) => {
        if (result) {
          console.info(
            "[Original Net] Session created:",
            result.sessionId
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

  return <HomePage />;
}

export default App;
