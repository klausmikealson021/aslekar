import { sql } from "drizzle-orm";
import type { createDb } from "../index.js";
import { currencies, exchangeRateSources } from "../schema.js";

// ارزهای موردنیاز Original Net
const currencySeed = [
  {
    code: "USD",
    name: "دلار آمریکا",
    symbol: "$",
    decimalPlaces: 2
  },
  {
    code: "USDT",
    name: "تتر",
    symbol: "USDT",
    decimalPlaces: 4
  },
  {
    code: "GRAM",
    name: "گرام",
    symbol: "GRAM",
    decimalPlaces: 4
  },
  {
    code: "TMN",
    name: "تومان",
    symbol: "تومان",
    decimalPlaces: 0
  },
  {
    code: "XTR",
    name: "تلگرام استارز",
    symbol: "⭐",
    decimalPlaces: 0
  }
] satisfies (typeof currencies.$inferInsert)[];

// منابع دریافت نرخ ارز
const exchangeRateSourceSeed = [
  {
    id: "src_nerkhara",
    sourceKey: "nerkhara",
    name: "نرخ‌آرا",
    sourceType: "api",
    priority: 1,
    isActive: true,
    description: "منبع اصلی نرخ USDT به تومان"
  },
  {
    id: "src_wallex",
    sourceKey: "wallex",
    name: "والکس",
    sourceType: "api",
    priority: 2,
    isActive: true,
    description: "منبع پشتیبان USDT/TMN و منبع اصلی GRAM"
  },
  {
    id: "src_gate_io",
    sourceKey: "gate-io",
    name: "Gate.io",
    sourceType: "api",
    priority: 3,
    isActive: true,
    description: "منبع دوم نرخ GRAM/USDT"
  },
  {
    id: "src_manual",
    sourceKey: "manual",
    name: "نرخ دستی",
    sourceType: "manual",
    priority: 0,
    isActive: true,
    description: "ثبت دستی نرخ خرید و فروش توسط مدیر"
  }
] satisfies (typeof exchangeRateSources.$inferInsert)[];

/**
 * ثبت اولیه ارزها و منابع نرخ
 *
 * اجرای مجدد این تابع اطلاعات را تکراری نمی‌کند
 * و مقادیر پایه را به‌روزرسانی می‌کند.
 */
export async function seedPricing(
  db: ReturnType<typeof createDb>
): Promise<void> {
  await db
    .insert(currencies)
    .values(currencySeed)
    .onConflictDoUpdate({
      target: currencies.code,
      set: {
        name: sql`excluded.name`,
        symbol: sql`excluded.symbol`,
        decimalPlaces: sql`excluded.decimal_places`,
        isActive: true,
        updatedAt: new Date()
      }
    });

  await db
    .insert(exchangeRateSources)
    .values(exchangeRateSourceSeed)
    .onConflictDoUpdate({
      target: exchangeRateSources.sourceKey,
      set: {
        name: sql`excluded.name`,
        sourceType: sql`excluded.source_type`,
        priority: sql`excluded.priority`,
        isActive: true,
        description: sql`excluded.description`,
        updatedAt: new Date()
      }
    });
}