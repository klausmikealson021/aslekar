import { useState } from "react";

import Header from "./components/Header/Header";
import HeroSlider from "./components/HeroSlider/HeroSlider";
import ServicePanels from "./components/ServicePanels/ServicePanels";
import RegularGifts from "./components/RegularGifts/RegularGifts";
import CollectibleGifts from "./components/CollectibleGifts/CollectibleGifts";
import CollectibleUsernames from "./components/CollectibleUsernames/CollectibleUsernames";
import AnonymousNumbers from "./components/AnonymousNumbers/AnonymousNumbers";
import ExclusiveServices from "./components/ExclusiveServices/ExclusiveServices";
import ComingSoonPopup from "./components/ComingSoonPopup/ComingSoonPopup";
import TopUsers from "./components/TopUsers/TopUsers";
import CustomerReviews from "./components/CustomerReviews/CustomerReviews";
import type { TelegramAuthUser } from "../../telegram/auth";
import Footer from "./components/Footer/Footer";

const SHOW_COLLECTIBLE_GIFTS = false;
const SHOW_COLLECTIBLE_USERNAMES = false;
const SHOW_ANONYMOUS_NUMBERS = false;
const SHOW_TOP_USERS = false;
const SHOW_CUSTOMER_REVIEWS = false;

interface HomePageProps {
  telegramUser: TelegramAuthUser | null;
  sessionId: string | null;
  onNavigate: (path: string) => void;
}

export default function HomePage({
  telegramUser,
  sessionId,
  onNavigate,
}: HomePageProps) {
  const [comingSoonOpen, setComingSoonOpen] = useState(false);

  console.log("Telegram user:", telegramUser);

  return (
    <main className="app">
      <Header
        telegramUser={telegramUser}
        onComingSoon={() => setComingSoonOpen(true)}
      />

      <HeroSlider />
      <ServicePanels sessionId={sessionId} />

      <RegularGifts
        sessionId={sessionId}
        onViewAll={() => onNavigate("/regular-gifts")}
      />

      {SHOW_COLLECTIBLE_GIFTS && (
        <CollectibleGifts onViewAll={() => onNavigate("/collectible-gifts")} />
      )}

      {SHOW_COLLECTIBLE_USERNAMES && <CollectibleUsernames />}
      {SHOW_ANONYMOUS_NUMBERS && <AnonymousNumbers />}

      <ExclusiveServices onServiceClick={() => setComingSoonOpen(true)} />

      {SHOW_TOP_USERS && <TopUsers />}
      {SHOW_CUSTOMER_REVIEWS && <CustomerReviews />}

      <Footer />

      <ComingSoonPopup
        isOpen={comingSoonOpen}
        onClose={() => setComingSoonOpen(false)}
      />
    </main>
  );
}
