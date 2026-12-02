import {
  StarsPricingError,
  type StarsMoney,
  type StarsOrderPrice,
  type StarsPricingContext,
  type StarsPricingTier,
  type StarsReferencePrice,
} from "./types.js";

const PURCHASE_PRICE_SCALE = 10_000;
const PROFIT_PERCENT_SCALE = 10_000;
const REFERENCE_QUANTITY = 1_000;

function assertPositiveNumber(
  value: number,
  field: string
): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new StarsPricingError(
      `Invalid value: ${field}`,
      "INVALID_PRICING_VALUE"
    );
  }
}

function roundPrice(
  value: number,
  mode: "ceil" | "nearest" | "floor"
): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new StarsPricingError(
      "Cannot round an invalid price",
      "INVALID_PRICE"
    );
  }

  switch (mode) {
    case "ceil":
      return Math.ceil(value);

    case "nearest":
      return Math.round(value);

    case "floor":
      return Math.floor(value);
  }
}

function getTier(
  tiers: StarsPricingTier[],
  quantity: number
): StarsPricingTier {
  const tier = tiers.find(
    (item) =>
      quantity >= item.minQuantity &&
      quantity <= item.maxQuantity
  );

  if (!tier) {
    throw new StarsPricingError(
      `No pricing tier found for ${quantity} Stars`,
      "PRICING_TIER_NOT_FOUND"
    );
  }

  return tier;
}

function getSupplyCostUsdt(
  quantity: number,
  context: StarsPricingContext
): number {
  const { settings } = context;

  if (settings.currencyCode !== "USDT") {
    throw new StarsPricingError(
      "Stars purchase currency must be USDT",
      "UNSUPPORTED_PURCHASE_CURRENCY"
    );
  }

  assertPositiveNumber(settings.pricingUnit, "pricingUnit");
  assertPositiveNumber(settings.purchasePrice, "purchasePrice");

  const purchasePrice =
    settings.purchasePrice / PURCHASE_PRICE_SCALE;

  return (quantity / settings.pricingUnit) * purchasePrice;
}

function convertUsdtToMoney(
  usdt: number,
  context: StarsPricingContext
): StarsMoney {
  const tmn = usdt * context.rates.usdtTmn;
  const gram = usdt / context.rates.gramUsdt;

  if (
    !Number.isFinite(tmn) ||
    !Number.isFinite(gram) ||
    tmn <= 0 ||
    gram <= 0
  ) {
    throw new StarsPricingError(
      "Currency conversion failed",
      "CURRENCY_CONVERSION_FAILED"
    );
  }

  return {
    tmn,
    usdt,
    gram,
  };
}

function applyProfit(
  cost: number,
  profitPercent: number
): number {
  if (
    !Number.isFinite(profitPercent) ||
    profitPercent < 0
  ) {
    throw new StarsPricingError(
      "Invalid profit percentage",
      "INVALID_PROFIT_PERCENT"
    );
  }

  return cost * (
    1 + profitPercent / PROFIT_PERCENT_SCALE
  );
}

/**
 * Calculates the final price for a real Stars order.
 * Fixed order fee and tier profit are both included.
 */
export function calculateStarsOrder(
  quantity: number,
  context: StarsPricingContext
): StarsOrderPrice {
  const { settings, tiers } = context;

  if (
    !Number.isSafeInteger(quantity) ||
    quantity < settings.minQuantity ||
    quantity > settings.maxQuantity
  ) {
    throw new StarsPricingError(
      `Quantity must be between ${settings.minQuantity} and ${settings.maxQuantity}`,
      "INVALID_STARS_QUANTITY"
    );
  }

  if (
    settings.fixedOrderFeeCurrencyCode !== "TMN" ||
    settings.fixedOrderFee < 0
  ) {
    throw new StarsPricingError(
      "Fixed order fee must be a non-negative TMN amount",
      "INVALID_FIXED_ORDER_FEE"
    );
  }

  const tier = getTier(tiers, quantity);

  const supplyCostUsdt = getSupplyCostUsdt(
    quantity,
    context
  );

  const supplyCost = convertUsdtToMoney(
    supplyCostUsdt,
    context
  );

  const fixedOrderFeeTmn = settings.fixedOrderFee;

  const baseCostTmn =
    supplyCost.tmn + fixedOrderFeeTmn;

  const priceBeforeRounding = applyProfit(
    baseCostTmn,
    tier.profitPercent
  );

  const finalPriceTmn = roundPrice(
    priceBeforeRounding,
    settings.roundingMode
  );

  const totalUsdt =
    finalPriceTmn / context.rates.usdtTmn;

  const totalGram =
    totalUsdt / context.rates.gramUsdt;

  const total: StarsMoney = {
    tmn: finalPriceTmn,
    usdt: totalUsdt,
    gram: totalGram,
  };

  const unit: StarsMoney = {
    tmn: total.tmn / quantity,
    usdt: total.usdt / quantity,
    gram: total.gram / quantity,
  };

  return {
    quantity,

    tier: {
      minQuantity: tier.minQuantity,
      maxQuantity: tier.maxQuantity,
      profitPercent: tier.profitPercent,
    },

    supplyCost,
    fixedOrderFeeTmn,
    baseCostTmn,
    profitTmn: finalPriceTmn - baseCostTmn,
    total,
    unit,
  };
}

/**
 * Calculates the central reference price for one Star.
 * Uses the tier containing 1000 Stars.
 * Does NOT include the fixed order fee.
 */
export function calculateStarsReferencePrice(
  context: StarsPricingContext
): StarsReferencePrice {
  const tier = getTier(
    context.tiers,
    REFERENCE_QUANTITY
  );

  const supplyCostUsdt = getSupplyCostUsdt(
    REFERENCE_QUANTITY,
    context
  );

  const supplyCost = convertUsdtToMoney(
    supplyCostUsdt,
    context
  );

  const referenceTotalTmn = applyProfit(
    supplyCost.tmn,
    tier.profitPercent
  );

  const referenceTotalUsdt =
    referenceTotalTmn / context.rates.usdtTmn;

  const referenceTotalGram =
    referenceTotalUsdt / context.rates.gramUsdt;

  const total: StarsMoney = {
    tmn: referenceTotalTmn,
    usdt: referenceTotalUsdt,
    gram: referenceTotalGram,
  };

  return {
    referenceQuantity: REFERENCE_QUANTITY,
    profitPercent: tier.profitPercent,
    total,

    perStar: {
      tmn: total.tmn / REFERENCE_QUANTITY,
      usdt: total.usdt / REFERENCE_QUANTITY,
      gram: total.gram / REFERENCE_QUANTITY,
    },
  };
}

/**
 * Converts a product price in TMN to Stars.
 * Uses the central reference price, without adding order fees.
 * Rounds upward to avoid undervaluing the product.
 */
export function convertTmnToStars(
  productPriceTmn: number,
  reference: StarsReferencePrice
): number {
  assertPositiveNumber(
    productPriceTmn,
    "productPriceTmn"
  );

  assertPositiveNumber(
    reference.perStar.tmn,
    "referencePricePerStarTmn"
  );

  const stars =
    productPriceTmn / reference.perStar.tmn;

  if (!Number.isFinite(stars) || stars <= 0) {
    throw new StarsPricingError(
      "Product to Stars conversion failed",
      "PRODUCT_STARS_CONVERSION_FAILED"
    );
  }

  return Math.ceil(stars);
}

/**
 * Converts a product price in USDT to Stars.
 * Uses the central reference price, without adding order fees.
 * Rounds upward to avoid undervaluing the product.
 */
export function convertUsdtToStars(
  productPriceUsdt: number,
  reference: StarsReferencePrice
): number {
  assertPositiveNumber(
    productPriceUsdt,
    "productPriceUsdt"
  );

  assertPositiveNumber(
    reference.perStar.usdt,
    "referencePricePerStarUsdt"
  );

  const stars =
    productPriceUsdt / reference.perStar.usdt;

  if (!Number.isFinite(stars) || stars <= 0) {
    throw new StarsPricingError(
      "Product to Stars conversion failed",
      "PRODUCT_STARS_CONVERSION_FAILED"
    );
  }

  return Math.ceil(stars);
}