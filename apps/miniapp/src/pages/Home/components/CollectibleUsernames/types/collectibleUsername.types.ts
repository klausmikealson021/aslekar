
export type UsernameSource =
  | "fragment"
  | "sales_tracker"
  | "getgems"
  | "originalnet";

export type UsernameCurrency = "TON" | "STARS" | "GRAM" | "USDT";

export type UsernameSaleType =
  | "fixed_price"
  | "auction"
  | "offer"
  | "not_listed";

export type UsernameStatus =
  | "for_sale"
  | "auction"
  | "sold"
  | "taken"
  | "available"
  | "unavailable";

export interface UsernamePrice {
  amount: number;
  currency: UsernameCurrency;
}

export interface UsernameDisplayPrices {
  toman?: number;
  ton?: number;
  usdt?: number;
  gram?: number;
  stars?: number;
}

export interface UsernameAuction {
  currentBid?: UsernamePrice;
  highestBid?: UsernamePrice;
  minimumBid?: UsernamePrice;
  endsAt?: string;
}

export interface UsernameOffer {
  amount: number;
  currency: UsernameCurrency;
  createdAt?: string;
}

export interface UsernameSale {
  type: UsernameSaleType;
  status: UsernameStatus;
  originalPrice?: UsernamePrice;
  displayPrices?: UsernameDisplayPrices;
  auction?: UsernameAuction;
  recentOffers?: UsernameOffer[];
}

export interface UsernameTelegramOwner {
  name?: string;
  username?: string;
  peerId?: string;
}

export interface UsernameWalletOwner {
  address?: string;
}

export interface UsernameOwnership {
  telegramOwner?: UsernameTelegramOwner;
  walletOwner?: UsernameWalletOwner;
}

export interface UsernameAvailability {
  status: UsernameStatus;
  checkedAt?: string;
  source?: UsernameSource;
}

export interface UsernameSourceInfo {
  provider: UsernameSource;
  marketplace?: "fragment";
  url?: string;
  updatedAt?: string;
}

export interface CollectibleUsername {
  id: string;
  username: string;
  slug?: string;

  sale: UsernameSale;

  ownership?: UsernameOwnership;
  availability?: UsernameAvailability;

  source: UsernameSourceInfo;
}

export interface CollectibleUsernamesResponse {
  items: CollectibleUsername[];
  total?: number;
  nextOffset?: string;
  updatedAt?: string;
}
