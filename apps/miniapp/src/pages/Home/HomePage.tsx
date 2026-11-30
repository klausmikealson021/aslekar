
import Header from "./components/Header/Header";
import HeroSlider from "./components/HeroSlider/HeroSlider";
import ServicePanels from "./components/ServicePanels/ServicePanels";
import RegularGifts from "./components/RegularGifts/RegularGifts";
import CollectibleGifts from "./components/CollectibleGifts/CollectibleGifts";
import CollectibleUsernames from "./components/CollectibleUsernames/CollectibleUsernames";
import AnonymousNumbers from "./components/AnonymousNumbers/AnonymousNumbers";
import ExclusiveServices from "./components/ExclusiveServices/ExclusiveServices";
import TopUsers from "./components/TopUsers/TopUsers";
import CustomerReviews from "./components/CustomerReviews/CustomerReviews";
import BottomNavigation from "./components/BottomNavigation/BottomNavigation";
import type { TelegramAuthUser } from "../../telegram/auth";

const SHOW_COLLECTIBLE_GIFTS = false;
const SHOW_COLLECTIBLE_USERNAMES = false;
const SHOW_ANONYMOUS_NUMBERS = false;

const goToAllRegularGifts = () => {
  window.location.href = "/regular-gifts";
};

const goToAllCollectibleGifts = () => {
  window.location.href = "/collectible-gifts";
};

interface HomePageProps {
  telegramUser: TelegramAuthUser | null;
  sessionId: string | null;
}

export default function HomePage({
  telegramUser,
  sessionId,
}: HomePageProps) {
  console.log("Telegram user:", telegramUser);

  return (
    <main className="app">
      <Header
        telegramUser={telegramUser}
        sessionId={sessionId}
      />

      <HeroSlider />
      <ServicePanels />

      <RegularGifts onViewAll={goToAllRegularGifts} />

      {SHOW_COLLECTIBLE_GIFTS && (
        <CollectibleGifts onViewAll={goToAllCollectibleGifts} />
      )}

      {SHOW_COLLECTIBLE_USERNAMES && <CollectibleUsernames />}

      {SHOW_ANONYMOUS_NUMBERS && <AnonymousNumbers />}

      <ExclusiveServices />
      <TopUsers />
      <CustomerReviews />
      <BottomNavigation />
    </main>
  );
}
