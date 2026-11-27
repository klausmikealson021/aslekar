
import type { RegularGift } from "../components/GiftCard/GiftCard";

export const regularGifts: RegularGift[] = [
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
