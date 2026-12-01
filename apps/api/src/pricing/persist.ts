
import { and, eq } from "drizzle-orm";
import type { createDb } from "../db/index.js";
import {
  exchangeRates,
  exchangeRateSources,
  exchangeRateUpdateLogs,
} from "../db/schema.js";
import type { collectPricingRates } from "./index.js";

type PricingResult = Awaited<
  ReturnType<typeof collectPricingRates>
>;

type Database = ReturnType<typeof createDb>;

const RATE_SCALE = 1_000_000_000;

function toRateValue(value: number): number {
  const result = Math.round(value * RATE_SCALE);

  if (!Number.isSafeInteger(result) || result <= 0) {
    throw new Error(`Invalid rate value: ${value}`);
  }

  return result;
}

export async function persistPricingRates(
  db: Database,
  result: PricingResult
) {
  const sourceRows = await db
    .select({
      id: exchangeRateSources.id,
      sourceKey: exchangeRateSources.sourceKey,
    })
    .from(exchangeRateSources)
    .where(eq(exchangeRateSources.isActive, true));

  const sourceIds = new Map(
    sourceRows.map((source) => [
      source.sourceKey,
      source.id,
    ])
  );

  const now = new Date();

  const ratesToSave: Array<{
    base: string;
    quote: string;
    side: "buy" | "sell";
    value: number;
    sourceKey: string;
    metadata: string;
  }> = [];

  const usdt = result.selection.usdtTmn;

  if (usdt.status === "selected") {
    for (const side of ["buy", "sell"] as const) {
      ratesToSave.push({
        base: "USDT",
        quote: "TMN",
        side,
        value: usdt.value,
        sourceKey: usdt.selectedSource,
        metadata: JSON.stringify({
          reason: usdt.reason,
          differencePercent: usdt.differencePercent,
        }),
      });
    }
  }

  const gram = result.selection.gramUsdt;

  if (gram.status === "selected") {
    ratesToSave.push(
      {
        base: "GRAM",
        quote: "USDT",
        side: "buy",
        value: gram.buyCostUsdt,
        sourceKey: gram.buySource,
        metadata: JSON.stringify({
          reason: gram.reason,
          askDifferenceUsdt: gram.askDifferenceUsdt,
        }),
      },
      {
        base: "GRAM",
        quote: "USDT",
        side: "sell",
        value: gram.sellValueUsdt,
        sourceKey: gram.sellSource,
        metadata: JSON.stringify({
          reason: gram.reason,
          bidDifferenceUsdt: gram.bidDifferenceUsdt,
        }),
      }
    );
  }

  const operations = [];

  for (const rate of ratesToSave) {
    const sourceId = sourceIds.get(rate.sourceKey);

    if (!sourceId) {
      throw new Error(
        `Pricing source not found or inactive: ${rate.sourceKey}`
      );
    }

    operations.push(
      db
        .update(exchangeRates)
        .set({ isSelected: false })
        .where(
          and(
            eq(exchangeRates.baseCurrencyCode, rate.base),
            eq(exchangeRates.quoteCurrencyCode, rate.quote),
            eq(exchangeRates.rateSide, rate.side),
            eq(exchangeRates.isSelected, true)
          )
        )
    );

    operations.push(
      db.insert(exchangeRates).values({
        id: crypto.randomUUID(),
        baseCurrencyCode: rate.base,
        quoteCurrencyCode: rate.quote,
        rateSide: rate.side,
        rateValue: toRateValue(rate.value),
        rateScale: RATE_SCALE,
        sourceId,
        isManual: false,
        isSelected: true,
        fetchedAt: now,
        expiresAt: null,
        metadata: rate.metadata,
      })
    );
  }

  const successfulSources = [
    result.sources.nerkhara,
    result.sources.wallex,
    result.sources.gate,
  ].filter((source) => source.status === "success").length;

  const failedSources = 3 - successfulSources;

  const savedRates = ratesToSave.length;

  const status =
    savedRates === 4
      ? "success"
      : savedRates > 0
        ? "partial"
        : "failed";

  operations.push(
    db.insert(exchangeRateUpdateLogs).values({
      id: crypto.randomUUID(),
      status,
      attemptCount: 1,
      totalSources: 3,
      successfulSources,
      failedSources,
      totalRatesUpdated: savedRates,
      errorMessage:
        savedRates === 0
          ? "No valid exchange rates were selected"
          : null,
      metadata: JSON.stringify({
        fetchedAt: result.fetchedAt,
        selection: result.selection,
        sources: result.sources,
      }),
      startedAt: now,
      finishedAt: now,
    })
  );

  if (operations.length > 0) {
  await db.batch(
    operations as [typeof operations[number], ...typeof operations]
  );
  }

  return {
    success: savedRates > 0,
    status,
    savedRates,
    successfulSources,
    failedSources,
    selection: result.selection,
  };
}
