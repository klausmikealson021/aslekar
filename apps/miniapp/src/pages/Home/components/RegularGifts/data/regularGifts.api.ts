import { API_BASE_URL } from "../../../../../telegram/auth";
import { regularGifts } from "./regularGifts.data";
import type { RegularGift } from "../components/GiftCard/GiftCard";

interface RegularGiftApiItem {
  id: string;
  telegramGiftId: string;
  title: string;
  emoji: string | null;
  purchaseStars: number;
convertStars: number;
profitStars: number;
sellPriceStars: number;
isLimited: number | boolean;
isSoldOut: number | boolean;
  isPremiumOnly: number | boolean;
  availability: string | null;
  perUserAvailability: number | null;
  soldOutInfo: string | null;
  upgradeStars: number | null;
  upgradeVariants: string | null;
  lockedUntil: string | null;
  resaleFloorPrice: number | null;
  hasPeerColor: number | boolean;
  lastSeenAt: string | null;
}

interface RegularGiftsApiResponse {
  success: boolean;
  total: number;
  gifts: RegularGiftApiItem[];
}

const toBoolean = (value: number | boolean | null | undefined) =>
  value === true || value === 1;

export async function fetchRegularGifts(): Promise<RegularGift[]> {
  const response = await fetch(`${API_BASE_URL}/api/gifts/regular`);

  if (!response.ok) {
    throw new Error(`Regular gifts request failed: ${response.status}`);
  }

  const result = (await response.json()) as RegularGiftsApiResponse;

  if (!result.success || result.total !== 11 || result.gifts?.length !== 11) {
    throw new Error("Regular gifts data is incomplete");
  }

  const localGifts = new Map(
    regularGifts.map((gift) => [gift.id, gift])
  );

  return result.gifts.map((item) => {
    const localGift = localGifts.get(item.id);

    if (
  !localGift ||
  !Number.isFinite(Number(item.purchaseStars)) ||
  !Number.isFinite(Number(item.profitStars)) ||
  !Number.isFinite(Number(item.sellPriceStars)) ||
  Number(item.profitStars) < 0 ||
  Number(item.sellPriceStars) !==
    Number(item.purchaseStars) + Number(item.profitStars)
) {
  throw new Error(`Invalid regular gift pricing data: ${item.id}`);
}

    const isSoldOut = toBoolean(item.isSoldOut);

    return {
      id: item.id,
      title: item.title,
      emoji: item.emoji?.trim() || localGift.emoji || "🎁",
      media: localGift.media,

      telegramStarsPrice: Number(item.purchaseStars),
convertStars: Number(item.convertStars),

profitStars: Number(item.profitStars),
sellPriceStars: Number(item.sellPriceStars),

      availability: isSoldOut
        ? "sold_out"
        : item.availability === "unavailable"
          ? "unavailable"
          : "available",

      isLimited: toBoolean(item.isLimited),
      requiresPremium: toBoolean(item.isPremiumOnly),
      updatedAt: item.lastSeenAt ?? undefined,
    };
  });
}