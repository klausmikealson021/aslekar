
import "dotenv/config";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync
} from "node:fs";
import { resolve } from "node:path";
import { TelegramClient } from "@mtcute/node";

import { REGULAR_GIFTS } from "./regular-gifts.config.js";

const apiId = Number(process.env.TELEGRAM_API_ID);
const apiHash = process.env.TELEGRAM_API_HASH;

if (!Number.isInteger(apiId) || apiId <= 0 || !apiHash) {
  throw new Error("Telegram API credentials are missing or invalid.");
}

const TARGET_GIFTS = REGULAR_GIFTS;

const TELEGRAM_GIFT_IDS = TARGET_GIFTS.map(
  (gift) => gift.telegramGiftId
);

if (
  TARGET_GIFTS.length !== 11 ||
  new Set(TELEGRAM_GIFT_IDS).size !== 11
) {
  throw new Error("Exactly 11 unique regular gifts must be configured.");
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

function normalizeValue(value: unknown): unknown {
  if (typeof value === "bigint") {
    return value.toString();
  }

  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  if (typeof value === "object") {
    const item = value as Record<string, unknown>;

    if (
      typeof item.low === "number" &&
      typeof item.high === "number" &&
      typeof item.toString === "function"
    ) {
      return String(item.toString());
    }

    const result: Record<string, unknown> = {};

    for (const [key, nestedValue] of Object.entries(item)) {
      if (typeof nestedValue !== "function") {
        result[key] = normalizeValue(nestedValue);
      }
    }

    return result;
  }

  return value;
}

function normalizeStars(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  const normalized = String(value);

  if (!/^\d+$/.test(normalized)) {
    throw new Error(`Invalid Telegram Stars value: ${normalized}`);
  }

  return normalized;
}

function readPreviousSnapshot(path: string): any | null {
  if (!existsSync(path)) {
    return null;
  }

  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new Error("Previous snapshot is invalid. It was not overwritten.");
  }
}

function getChangedFields(
  previous: Record<string, unknown>,
  current: Record<string, unknown>
): string[] {
  const fields = new Set([
    ...Object.keys(previous),
    ...Object.keys(current)
  ]);

  return [...fields].filter(
    (field) =>
      JSON.stringify(previous[field]) !== JSON.stringify(current[field])
  );
}

async function main() {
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

  try {
    console.log("[Telegram Collector] Fetching regular gifts...");

    const telegramGifts = await tg.getStarGiftOptions();

    const telegramGiftMap = new Map(
      telegramGifts.map((gift) => [String(gift.id), gift])
    );

    const missingIds = TELEGRAM_GIFT_IDS.filter(
      (id) => !telegramGiftMap.has(id)
    );

    if (missingIds.length > 0) {
      throw new Error(
        `Some configured Telegram gifts were not found: ${missingIds.join(", ")}`
      );
    }

    const snapshotGifts = TARGET_GIFTS.map((projectGift) => {
     const telegramId = projectGift.telegramGiftId;
      const telegramGift = telegramGiftMap.get(telegramId);

      if (!telegramGift) {
        throw new Error(`Telegram gift ${telegramId} is missing.`);
      }

      return {
        projectGiftId: projectGift.id,
        title: projectGift.title,
        telegramGiftId: telegramId,

        purchaseStars: normalizeStars(telegramGift.purchaseStars),
        convertStars: normalizeStars(telegramGift.convertStars),

        isLimited: telegramGift.isLimited ?? null,
        isSoldOut: telegramGift.isSoldOut ?? null,
        isPremiumOnly: telegramGift.isPremiumOnly ?? null,

        availability: normalizeValue(telegramGift.availability),
        perUserAvailability: normalizeValue(
          telegramGift.perUserAvailability
        ),
        soldOutInfo: normalizeValue(telegramGift.soldOutInfo),

        upgradeStars: normalizeStars(telegramGift.upgradeStars),
        upgradeVariants: normalizeValue(telegramGift.upgradeVariants),

        lockedUntil: normalizeValue(telegramGift.lockedUntil),
        resaleFloorPrice: normalizeStars(telegramGift.resaleFloorPrice),

        hasPeerColor: telegramGift.hasPeerColor ?? null,

        sticker: normalizeValue(telegramGift.sticker),
        background: normalizeValue(telegramGift.background)
      };
    });

    if (snapshotGifts.length !== 11) {
      throw new Error("Snapshot validation failed: expected 11 gifts.");
    }

    const dataDirectory = resolve(process.cwd(), "data");
    mkdirSync(dataDirectory, { recursive: true });

    const snapshotPath = resolve(
      dataDirectory,
      "regular-gifts-current.json"
    );

    const historyPath = resolve(
      dataDirectory,
      "regular-gifts-history.jsonl"
    );

    const previousSnapshot = readPreviousSnapshot(snapshotPath);

    const previousGifts = new Map<string, Record<string, unknown>>(
      (previousSnapshot?.gifts ?? []).map(
        (gift: Record<string, unknown>) => [
          String(gift.telegramGiftId),
          gift
        ]
      )
    );

    const changes = snapshotGifts.flatMap((currentGift) => {
      const previousGift = previousGifts.get(currentGift.telegramGiftId);

      if (!previousGift) {
        return [{
          projectGiftId: currentGift.projectGiftId,
          telegramGiftId: currentGift.telegramGiftId,
          changeType: "initial",
          changedFields: Object.keys(currentGift)
        }];
      }

      const changedFields = getChangedFields(
        previousGift,
        currentGift
      );

      if (changedFields.length === 0) {
        return [];
      }

      return [{
        projectGiftId: currentGift.projectGiftId,
        telegramGiftId: currentGift.telegramGiftId,
        changeType: "updated",
        changedFields
      }];
    });

    const output = {
      source: "Telegram MTProto",
      accountId: String(account.id),
      fetchedAt: new Date().toISOString(),
      totalFetched: snapshotGifts.length,
      totalChanged: changes.length,
      gifts: snapshotGifts,
      changes
    };


    const apiUrl =
      process.env.GIFT_SYNC_API_URL ??
      "https://original-net-api-production.mute-king-746a.workers.dev";

    const syncSecret = process.env.GIFT_SYNC_SECRET;

    if (!syncSecret) {
      throw new Error("GIFT_SYNC_SECRET is missing.");
    }

    console.log("[Telegram Collector] Sending snapshot to API...");

    const response = await fetch(
      `${apiUrl}/internal/telegram/gifts/sync`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${syncSecret}`
        },
        body: JSON.stringify(output)
      }
    );

    const syncResult = await response.json() as {
      success?: boolean;
      message?: string;
      created?: number;
      updated?: number;
      unchanged?: number;
      totalFetched?: number;
    };

    if (!response.ok || !syncResult.success) {
      throw new Error(
        syncResult.message ?? `API sync failed: ${response.status}`
      );
    }

    console.log("[Telegram Collector] API sync successful.");
    console.log("Created:", syncResult.created);
    console.log("Updated:", syncResult.updated);
    console.log("Unchanged:", syncResult.unchanged);


    const temporaryPath = `${snapshotPath}.tmp`;

    writeFileSync(
      temporaryPath,
      JSON.stringify(output, null, 2),
      "utf8"
    );

    renameSync(temporaryPath, snapshotPath);

    appendFileSync(
      historyPath,
      JSON.stringify({
        fetchedAt: output.fetchedAt,
        totalFetched: output.totalFetched,
        totalChanged: output.totalChanged,
        changes
      }) + "\n",
      "utf8"
    );

    console.log("------------------------------------");
    console.log("[Telegram Collector] Sync completed.");
    console.log("Total gifts:", snapshotGifts.length);
    console.log("Changed gifts:", changes.length);
    console.log("Snapshot:", snapshotPath);
    console.log("History:", historyPath);
    console.log("------------------------------------");

    console.table(
      snapshotGifts.map((gift) => ({
        projectId: gift.projectGiftId,
        title: gift.title,
        telegramId: gift.telegramGiftId,
        purchase: gift.purchaseStars,
        convert: gift.convertStars
      }))
    );

    if (changes.length > 0) {
      console.log("[Telegram Collector] Detected changes:");
      console.table(changes);
    } else {
      console.log("[Telegram Collector] No changes detected.");
    }
  } catch (error) {
    console.error("[Telegram Collector] Sync failed:", error);
    process.exitCode = 1;
  }
}

await main();
