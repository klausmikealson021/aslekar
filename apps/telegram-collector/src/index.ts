
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { TelegramClient } from "@mtcute/node";

// =========================================
// TELEGRAM CONNECTION — KEEP AS CONFIGURED
// =========================================

const apiId = Number(process.env.TELEGRAM_API_ID);
const apiHash = process.env.TELEGRAM_API_HASH;

if (!Number.isInteger(apiId) || apiId <= 0 || !apiHash) {
  throw new Error("Telegram API credentials are missing or invalid.");
}

const sessionDirectory = resolve(process.cwd(), "sessions");

mkdirSync(sessionDirectory, { recursive: true });

const tg = new TelegramClient({
  apiId,
  apiHash,
  storage: resolve(sessionDirectory, "ON-MTPROTO-GIFTS-01"),
  initConnectionOptions: {
    deviceModel: "Original Net MTProto Collector",
    systemVersion: "Windows 11",
    appVersion: "1.0.0",
    systemLangCode: "en",
    langPack: "",
    langCode: "en"
  }
});

console.log("[Telegram Collector] Connecting...");

const account = await tg.start({
  phone: () => tg.input("Phone number: "),
  code: () => tg.input("Telegram login code: "),
  password: () => tg.input("Two-step verification password: ")
});

if (String(account.id) !== "5149996157") {
  console.error(
    "ERROR: Logged-in account ID does not match the operational account."
  );
  process.exit(1);
}

console.log("[Telegram Collector] Login successful.");
console.log("Account ID:", account.id);


// =========================================
// FILTER SETTINGS
// =========================================

const MAX_GIFT_NUMBER = 5000;
const MIN_PRICE_TON = 300;
const PAGE_SIZE = 100;
const NANO_TON = 1_000_000_000;


// =========================================
// HELPERS
// =========================================

function readProperty(object: any, property: string): any {
  try {
    const value = object?.[property];

    return typeof value === "function"
      ? value.call(object)
      : value ?? null;
  } catch {
    return null;
  }
}

function toNumber(value: any): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  const result = Number(String(value));

  return Number.isFinite(result) ? result : null;
}

function makeRarity(attribute: any) {
  const permille = readProperty(attribute, "permille");

  if (permille === null) {
    return undefined;
  }

  return {
    value: Number(permille),
    unit: "permille" as const,
    source: "telegram" as const
  };
}


// =========================================
// BLACK BACKDROP DETECTION
// =========================================

function isBlackBackdrop(backdrop: any): boolean {
  if (!backdrop) {
    return false;
  }

  const name = String(
    readProperty(backdrop, "name") ?? ""
  ).toLowerCase();

  if (name.includes("black")) {
    return true;
  }

  const centerColor = toNumber(
    readProperty(backdrop, "centerColor")
  );

  const edgeColor = toNumber(
    readProperty(backdrop, "edgeColor")
  );

  if (centerColor === null || edgeColor === null) {
    return false;
  }

  function luminance(color: number): number {
    const red = (color >> 16) & 255;
    const green = (color >> 8) & 255;
    const blue = color & 255;

    return (
      0.2126 * red +
      0.7152 * green +
      0.0722 * blue
    ) / 255;
  }

  return (
    luminance(centerColor) <= 0.12 &&
    luminance(edgeColor) <= 0.12
  );
}


// =========================================
// ATTRIBUTE BUILDER
// =========================================

function makeAttribute(attribute: any) {
  if (!attribute) {
    return undefined;
  }

  return {
    name: readProperty(attribute, "name"),
    rarity: makeRarity(attribute)
  };
}


// =========================================
// COLLECT BLACK BACKDROP GIFTS
// =========================================

console.log("\n=========================================");
console.log("[Black Backdrop Finder] Starting...");
console.log("=========================================");

console.log("Required conditions:");
console.log("- Black backdrop");
console.log(`- Gift number below ${MAX_GIFT_NUMBER}`);
console.log(`- Price above ${MIN_PRICE_TON} TON`);

const giftTypes = await tg.getStarGiftOptions();

console.log("\nGift types found:", giftTypes.length);

const foundGifts = new Map<string, any>();

let checkedListings = 0;
let blackBackdropMatches = 0;
let numberMatches = 0;
let priceMatches = 0;
let failedGiftTypes = 0;


// =========================================
// PROCESS GIFT TYPES
// =========================================

for (let index = 0; index < giftTypes.length; index++) {
  const giftType = giftTypes[index];

  const giftId = readProperty(giftType, "id");

  if (!giftId) {
    continue;
  }

  const giftTitle =
    readProperty(giftType, "title") ?? String(giftId);

  console.log(
    `\n[${index + 1}/${giftTypes.length}] Checking ${giftTitle}...`
  );

  let offset: string | undefined;
  const visitedOffsets = new Set<string>();

  try {
    do {
      const page = await tg.getStarGiftResaleOptions({
        giftId,
        limit: PAGE_SIZE,
        offset
      });

      console.log(
        `Received ${page.length} collectible listings.`
      );

      checkedListings += page.length;


      // =====================================
      // PROCESS EACH COLLECTIBLE
      // =====================================

      for (const collectible of page) {

        // شرط اول: بک‌دراپ مشکی

        const backdrop = readProperty(
          collectible,
          "backdrop"
        );

        if (!isBlackBackdrop(backdrop)) {
          continue;
        }

        blackBackdropMatches++;


        // شرط دوم: شماره کلکسیونی کمتر از 5000

        const uniqueNumber = toNumber(
          readProperty(collectible, "num")
        );

        if (
          uniqueNumber === null ||
          uniqueNumber >= MAX_GIFT_NUMBER ||
          uniqueNumber <= 0
        ) {
          continue;
        }

        numberMatches++;


        // شرط سوم: قیمت بیشتر از 300 TON

        const tonPriceRaw = readProperty(
          collectible,
          "resellPriceTon"
        );

        const tonPrice = toNumber(tonPriceRaw);

        if (tonPrice === null || tonPrice <= 0) {
          continue;
        }

        const priceInTon = tonPrice / NANO_TON;

        if (priceInTon <= MIN_PRICE_TON) {
          continue;
        }

        priceMatches++;


        // =================================
        // COLLECT GIFT INFORMATION
        // =================================

        const slug = readProperty(
          collectible,
          "slug"
        );

        if (!slug) {
          continue;
        }

        const model = readProperty(
          collectible,
          "model"
        );

        const pattern = readProperty(
          collectible,
          "pattern"
        );

        const backdropPermille = readProperty(
          backdrop,
          "permille"
        );


        // =================================
        // SAVE GIFT IN MEMORY
        // =================================

        foundGifts.set(String(slug), {
          id: String(slug),

          giftId: String(
            readProperty(collectible, "regularGiftId")
          ),

          title: readProperty(
            collectible,
            "title"
          ),

          slug: String(slug),

          number: uniqueNumber,

          media: {
            type: "unavailable"
          },

          attributes: {
            model: makeAttribute(model),

            pattern: makeAttribute(pattern),

            backdrop: {
              name: readProperty(backdrop, "name"),

              id: readProperty(backdrop, "id"),

              rarity:
                backdropPermille !== null
                  ? {
                      value: Number(backdropPermille),
                      unit: "permille",
                      source: "telegram"
                    }
                  : undefined,

              centerColor: readProperty(
                backdrop,
                "centerColor"
              ),

              edgeColor: readProperty(
                backdrop,
                "edgeColor"
              ),

              patternColor: readProperty(
                backdrop,
                "patternColor"
              ),

              textColor: readProperty(
                backdrop,
                "textColor"
              )
            }
          },

          sale: {
            type: "fixed_price",
            status: "available",

            originalPrice: {
              amount: priceInTon,
              currency: "TON"
            }
          },

          source: {
            provider: "telegram",
            updatedAt: new Date().toISOString()
          }
        });

        console.log(
          `[MATCH] ${slug} | #${uniqueNumber} | ${priceInTon} TON`
        );
      }


      // =====================================
      // PAGINATION
      // =====================================

      offset = page.next;

      if (offset) {
        if (visitedOffsets.has(offset)) {
          console.warn(
            "Repeated pagination offset. Stopping this gift type."
          );

          break;
        }

        visitedOffsets.add(offset);
      }

    } while (offset);

  } catch (error) {
    failedGiftTypes++;

    console.error(
      `[ERROR] ${giftTitle}:`,
      error instanceof Error
        ? error.message
        : String(error)
    );
  }
}


// =========================================
// SAVE RESULTS
// =========================================

const outputDirectory = resolve(
  process.cwd(),
  "../miniapp/public/data"
);

mkdirSync(outputDirectory, {
  recursive: true
});

const outputPath = resolve(
  outputDirectory,
  "collectible-gifts-black-backdrop.json"
);

const result = {
  updatedAt: new Date().toISOString(),

  filters: {
    backdrop: "black",
    maxGiftNumberExclusive: MAX_GIFT_NUMBER,
    minPriceTonExclusive: MIN_PRICE_TON
  },

  source: "Telegram resale marketplace",

  total: foundGifts.size,

  checkedListings,

  blackBackdropMatches,

  numberMatches,

  priceMatches,

  failedGiftTypes,

  items: Array.from(foundGifts.values())
};

writeFileSync(
  outputPath,
  JSON.stringify(result, null, 2),
  "utf8"
);


// =========================================
// FINAL SUMMARY
// =========================================

console.log("\n=========================================");
console.log("BLACK BACKDROP FINDER SUMMARY");
console.log("=========================================");

console.log("Gift types:", giftTypes.length);
console.log("Checked listings:", checkedListings);
console.log("Black backdrop matches:", blackBackdropMatches);
console.log("Number matches:", numberMatches);
console.log("Price matches:", priceMatches);
console.log("Final unique gifts:", foundGifts.size);
console.log("Failed gift types:", failedGiftTypes);

console.log("\nUpdated file:");
console.log(outputPath);

console.log("\n[Black Backdrop Finder] Completed.");
