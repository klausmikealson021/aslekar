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
import type { TelegramAuthUser } from "../../telegram/auth";

const SHOW_COLLECTIBLE_GIFTS = false;
const SHOW_COLLECTIBLE_USERNAMES = false;
const SHOW_ANONYMOUS_NUMBERS = false;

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
  console.log("Telegram user:", telegramUser);

  return (
    <main className="app">
      <Header telegramUser={telegramUser} sessionId={sessionId} />
      <HeroSlider />
      <ServicePanels />

      <RegularGifts onViewAll={() => onNavigate("/regular-gifts")} />

      {SHOW_COLLECTIBLE_GIFTS && (
        <CollectibleGifts onViewAll={() => onNavigate("/collectible-gifts")} />
      )}

      {SHOW_COLLECTIBLE_USERNAMES && <CollectibleUsernames />}
      {SHOW_ANONYMOUS_NUMBERS && <AnonymousNumbers />}

      <ExclusiveServices />
      <TopUsers />
      <CustomerReviews />
    </main>
  );
}
