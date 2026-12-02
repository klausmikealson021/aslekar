import {
  and,
  eq,
  gt,
  isNull,
  or,
} from "drizzle-orm";

import * as schema from "../../db/schema.js";
import type { createDb } from "../../db/index.js";

import {
  StarsPricingError,
  type StarsExchangeRates,
} from "./types.js";

type Database = ReturnType<typeof createDb>;

async function getSelectedRate(
  db: Database,
  baseCurrencyCode: string,
  quoteCurrencyCode: string,
  now: Date
): Promise<{ value: number; fetchedAt: Date }> {
  const rows = await db
    .select({
      rateValue: schema.exchangeRates.rateValue,
      rateScale: schema.exchangeRates.rateScale,
      fetchedAt: schema.exchangeRates.fetchedAt,
    })
    .from(schema.exchangeRates)
    .where(
      and(
        eq(schema.exchangeRates.baseCurrencyCode, baseCurrencyCode),
        eq(schema.exchangeRates.quoteCurrencyCode, quoteCurrencyCode),
        eq(schema.exchangeRates.rateSide, "sell"),
        eq(schema.exchangeRates.isSelected, true),
        or(
          isNull(schema.exchangeRates.expiresAt),
          gt(schema.exchangeRates.expiresAt, now)
        )
      )
    )
    .limit(1);

  const rate = rows[0];

  if (!rate) {
    throw new StarsPricingError(
      `No valid selected rate found for ${baseCurrencyCode}/${quoteCurrencyCode}`,
      "EXCHANGE_RATE_UNAVAILABLE"
    );
  }

  if (
    !Number.isFinite(rate.rateValue) ||
    !Number.isFinite(rate.rateScale) ||
    rate.rateValue <= 0 ||
    rate.rateScale <= 0
  ) {
    throw new StarsPricingError(
      `Invalid exchange rate for ${baseCurrencyCode}/${quoteCurrencyCode}`,
      "INVALID_EXCHANGE_RATE"
    );
  }

  const value = rate.rateValue / rate.rateScale;

  if (!Number.isFinite(value) || value <= 0) {
    throw new StarsPricingError(
      `Exchange rate calculation failed for ${baseCurrencyCode}/${quoteCurrencyCode}`,
      "INVALID_EXCHANGE_RATE"
    );
  }

  return {
    value,
    fetchedAt: rate.fetchedAt,
  };
}

export async function getStarsExchangeRates(
  db: Database
): Promise<StarsExchangeRates> {
  const now = new Date();

  const [usdtTmn, gramUsdt] = await Promise.all([
    getSelectedRate(db, "USDT", "TMN", now),
    getSelectedRate(db, "GRAM", "USDT", now),
  ]);

  return {
    usdtTmn: usdtTmn.value,
    gramUsdt: gramUsdt.value,
    fetchedAt: {
      usdtTmn: usdtTmn.fetchedAt,
      gramUsdt: gramUsdt.fetchedAt,
    },
  };
}