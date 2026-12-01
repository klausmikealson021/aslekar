import { createDb } from "../index.js";
import type { D1Database } from "@cloudflare/workers-types";
import { seedPricing } from "./pricing.js";

export interface SeedBindings {
  DB: D1Database;
}

export async function runPricingSeed(database: D1Database) {
  const db = createDb(database);

  await seedPricing(db);

  return {
    success: true,
    message: "Pricing currencies and sources seeded successfully"
  };
}