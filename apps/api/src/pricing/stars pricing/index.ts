import {
  and,
  asc,
  eq,
} from "drizzle-orm";

import * as schema from "../../db/schema.js";
import type { createDb } from "../../db/index.js";

import { getStarsExchangeRates } from "./rates.js";

import {
  calculateStarsOrder,
  calculateStarsReferencePrice,
  convertTmnToStars,
  convertUsdtToStars,
} from "./calculator.js";

import {
  StarsPricingError,
  type StarsPricingContext,
  type StarsPricingSettings,
  type StarsPricingTier,
} from "./types.js";

export * from "./types.js";

export {
  calculateStarsOrder,
  calculateStarsReferencePrice,
  convertTmnToStars,
  convertUsdtToStars,
};

type Database = ReturnType<typeof createDb>;

/**
 * Loads active Stars pricing settings, tiers and exchange rates.
 */
export async function getStarsPricingContext(
  db: Database
): Promise<StarsPricingContext> {
  const settingsRows = await db
    .select({
      id: schema.telegramStarsPricing.id,
      currencyCode: schema.telegramStarsPricing.currencyCode,
      pricingUnit: schema.telegramStarsPricing.pricingUnit,
      purchasePrice: schema.telegramStarsPricing.purchasePrice,
      fixedOrderFee: schema.telegramStarsPricing.fixedOrderFee,
      fixedOrderFeeCurrencyCode:
        schema.telegramStarsPricing.fixedOrderFeeCurrencyCode,
      minQuantity: schema.telegramStarsPricing.minQuantity,
      maxQuantity: schema.telegramStarsPricing.maxQuantity,
      roundingMode: schema.telegramStarsPricing.roundingMode,
    })
    .from(schema.telegramStarsPricing)
    .where(
      and(
        eq(schema.telegramStarsPricing.id, "default"),
        eq(schema.telegramStarsPricing.isActive, true)
      )
    )
    .limit(1);

  const settingsRow = settingsRows[0];

  if (!settingsRow) {
    throw new StarsPricingError(
      "Active Stars pricing configuration was not found",
      "STARS_PRICING_NOT_CONFIGURED"
    );
  }

  const tierRows = await db
    .select({
      id: schema.telegramStarsPricingTiers.id,
      minQuantity: schema.telegramStarsPricingTiers.minQuantity,
      maxQuantity: schema.telegramStarsPricingTiers.maxQuantity,
      profitPercent: schema.telegramStarsPricingTiers.profitPercent,
    })
    .from(schema.telegramStarsPricingTiers)
    .where(
      eq(schema.telegramStarsPricingTiers.isActive, true)
    )
    .orderBy(
      asc(schema.telegramStarsPricingTiers.minQuantity)
    );

  if (tierRows.length === 0) {
    throw new StarsPricingError(
      "No active Stars pricing tiers were found",
      "STARS_PRICING_TIERS_NOT_CONFIGURED"
    );
  }

  const settings: StarsPricingSettings = {
    ...settingsRow,
    roundingMode: settingsRow.roundingMode,
  };

  const tiers: StarsPricingTier[] = tierRows;

  const rates = await getStarsExchangeRates(db);

  return {
    settings,
    tiers,
    rates,
  };
}

/**
 * Calculates a real Stars order using current valid D1 rates.
 */
export async function getStarsOrderPrice(
  db: Database,
  quantity: number
) {
  const context = await getStarsPricingContext(db);

  return calculateStarsOrder(
    quantity,
    context
  );
}

/**
 * Returns the central reference price used by other products.
 */
export async function getStarsReference(
  db: Database
) {
  const context = await getStarsPricingContext(db);

  return calculateStarsReferencePrice(context);
}

/**
 * Converts a product price in TMN to Stars.
 */
export async function getProductPriceInStars(
  db: Database,
  productPriceTmn: number
) {
  const reference = await getStarsReference(db);

  return convertTmnToStars(
    productPriceTmn,
    reference
  );
}

/**
 * Converts a product price in USDT to Stars.
 */
export async function getProductPriceInStarsUsdt(
  db: Database,
  productPriceUsdt: number
) {
  const reference = await getStarsReference(db);

  return convertUsdtToStars(
    productPriceUsdt,
    reference
  );
}
