
export type AnonymousNumberSource =
  | "fragment"
  | "sales_tracker"
  | "getgems"
  | "originalnet";

export type NumberCurrency = "TON" | "STARS" | "GRAM" | "USDT";

export type NumberSaleType =
  | "fixed_price"
  | "auction"
  | "offer"
  | "not_listed";

export type NumberStatus =
  | "for_sale"
  | "auction"
  | "sold"
  | "taken"
  | "available"
  | "unavailable";

export interface NumberPrice {
  amount: number;
  currency: NumberCurrency;
}

export interface NumberDisplayPrices {
  toman?: number;
  ton?: number;
  usdt?: number;
  gram?: number;
  stars?: number;
}

export interface NumberAuction {
  currentBid?: NumberPrice;
  highestBid?: NumberPrice;
  minimumBid?: NumberPrice;
  endsAt?: string;
}

export interface NumberOffer {
  amount: number;
  currency: NumberCurrency;
  createdAt?: string;
}

export interface NumberSale {
  type: NumberSaleType;
  status: NumberStatus;
  originalPrice?: NumberPrice;
  displayPrices?: NumberDisplayPrices;
  auction?: NumberAuction;
  recentOffers?: NumberOffer[];
}

export interface NumberTelegramOwner {
  name?: string;
  username?: string;
  peerId?: string;
}

export interface NumberWalletOwner {
  address?: string;
}

export interface NumberOwnership {
  telegramOwner?: NumberTelegramOwner;
  walletOwner?: NumberWalletOwner;
}

export interface NumberAvailability {
  status: NumberStatus;
  checkedAt?: string;
  source?: AnonymousNumberSource;
}

export interface NumberSourceInfo {
  provider: AnonymousNumberSource;
  marketplace?: "fragment";
  url?: string;
  updatedAt?: string;
}

export interface AnonymousNumber {
  id: string;

  phoneNumber: string;
  prefix: "+888";
  slug?: string;

  sale: NumberSale;

  ownership?: NumberOwnership;
  availability?: NumberAvailability;

  source: NumberSourceInfo;
}

export interface AnonymousNumbersResponse {
  items: AnonymousNumber[];
  total?: number;
  nextOffset?: string;
  updatedAt?: string;
}
