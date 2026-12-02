export type StarsRoundingMode = "ceil" | "nearest" | "floor";

export interface StarsExchangeRates {
  usdtTmn: number;
  gramUsdt: number;
  fetchedAt: {
    usdtTmn: Date;
    gramUsdt: Date;
  };
}

export interface StarsPricingSettings {
  id: string;
  currencyCode: string;
  pricingUnit: number;
  purchasePrice: number;
  fixedOrderFee: number;
  fixedOrderFeeCurrencyCode: string;
  minQuantity: number;
  maxQuantity: number;
  roundingMode: StarsRoundingMode;
}

export interface StarsPricingTier {
  id: string;
  minQuantity: number;
  maxQuantity: number;
  profitPercent: number;
}

export interface StarsMoney {
  tmn: number;
  usdt: number;
  gram: number;
}

export interface StarsOrderPrice {
  quantity: number;
  tier: {
    minQuantity: number;
    maxQuantity: number;
    profitPercent: number;
  };
  supplyCost: StarsMoney;
  fixedOrderFeeTmn: number;
  baseCostTmn: number;
  profitTmn: number;
  total: StarsMoney;
  unit: StarsMoney;
}

export interface StarsReferencePrice {
  referenceQuantity: number;
  profitPercent: number;
  total: StarsMoney;
  perStar: StarsMoney;
}

export interface StarsPricingContext {
  settings: StarsPricingSettings;
  tiers: StarsPricingTier[];
  rates: StarsExchangeRates;
}

export class StarsPricingError extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = "StarsPricingError";
  }
}