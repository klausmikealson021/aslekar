
import Header from "./components/Header/Header";
import HeroSlider from "./components/HeroSlider/HeroSlider";
import ServicePanels from "./components/ServicePanels/ServicePanels";
import RegularGifts from "./components/RegularGifts/RegularGifts";
import type { RegularGift } from "./components/RegularGifts/components/GiftCard/GiftCard";
import CollectibleGifts from "./components/CollectibleGifts/CollectibleGifts";
import CollectibleUsernames from "./components/CollectibleUsernames/CollectibleUsernames";
import AnonymousNumbers from "./components/AnonymousNumbers/AnonymousNumbers";
import ExclusiveServices from "./components/ExclusiveServices/ExclusiveServices";
import TopUsers from "./components/TopUsers/TopUsers";
import CustomerReviews from "./components/CustomerReviews/CustomerReviews";
import BottomNavigation from "./components/BottomNavigation/BottomNavigation";

const SHOW_COLLECTIBLE_USERNAMES = false;
const SHOW_ANONYMOUS_NUMBERS = false;

const regularGifts: RegularGift[] = [
  {
    id: "gift_heart",
    title: "هدیه قلبی",
    media: { type: "tgs", url: "heart-gift.tgs" },
    telegramStarsPrice: 15,
    availability: "available",
  },
  {
    id: "gift_teddy",
    title: "خرس عروسکی",
    media: { type: "tgs", url: "teddy-bear.tgs" },
    telegramStarsPrice: 15,
    availability: "available",
  },
  {
    id: "gift_box",
    title: "جعبه هدیه",
    media: { type: "tgs", url: "gift-box.tgs" },
    telegramStarsPrice: 25,
    availability: "available",
  },
  {
    id: "gift_rose",
    title: "گل رز",
    media: { type: "tgs", url: "rose.tgs" },
    telegramStarsPrice: 25,
    availability: "available",
  },
  {
    id: "gift_birthday_cake",
    title: "کیک تولد",
    media: { type: "tgs", url: "birthday-cake.tgs" },
    telegramStarsPrice: 50,
    availability: "available",
    isBirthdayGift: true,
  },
  {
    id: "gift_bouquet",
    title: "دسته گل",
    media: { type: "tgs", url: "bouquet.tgs" },
    telegramStarsPrice: 50,
    availability: "available",
  },
  {
    id: "gift_rocket",
    title: "موشک",
    media: { type: "tgs", url: "rocket.tgs" },
    telegramStarsPrice: 50,
    availability: "available",
  },
  {
    id: "gift_champagne",
    title: "بطری شامپاین",
    media: { type: "tgs", url: "champagne.tgs" },
    telegramStarsPrice: 50,
    availability: "available",
  },
  {
    id: "gift_trophy",
    title: "جام قهرمانی",
    media: { type: "tgs", url: "trophy.tgs" },
    telegramStarsPrice: 100,
    availability: "available",
  },
  {
    id: "gift_ring",
    title: "انگشتر",
    media: { type: "tgs", url: "ring.tgs" },
    telegramStarsPrice: 100,
    availability: "available",
  },
  {
    id: "gift_diamond",
    title: "الماس",
    media: { type: "tgs", url: "diamond.tgs" },
    telegramStarsPrice: 100,
    availability: "available",
  },
];

export default function HomePage() {
  return (
    <main className="app">
      <Header />
      <HeroSlider />
      <ServicePanels />
      <RegularGifts gifts={regularGifts} />
      <CollectibleGifts />
      {SHOW_COLLECTIBLE_USERNAMES && <CollectibleUsernames />}
      {SHOW_ANONYMOUS_NUMBERS && <AnonymousNumbers />}
      <ExclusiveServices />
      <TopUsers />
      <CustomerReviews />
      <BottomNavigation />
    </main>
  );
}
