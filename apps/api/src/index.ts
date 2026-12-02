
import { collectPricingRates } from "./pricing/index.js";
import { persistPricingRates } from "./pricing/persist.js";

import {
  getStarsOrderPrice,
  getStarsReference,
  getProductPriceInStars,
  getProductPriceInStarsUsdt,
} from "./pricing/stars pricing/index.js";

import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { cors } from "hono/cors";
import { safeValidate } from "@tma.js/init-data";
import { createDb } from "./db/index.js";
import * as schema from "./db/schema.js";
import type {
  D1Database,
  ScheduledController,
} from "@cloudflare/workers-types";
import {
  and,
  desc,
  eq,
  gt,
  isNull,
  or,
  sql,
} from "drizzle-orm";

type Bindings = {
  DB: D1Database;
  APP_ENV: "development" | "production";
  APP_NAME: string;
  OWNER_TELEGRAM_ID: string;
  JWT_SECRET: string;
  TELEGRAM_BOT_TOKEN: string;
};

type AuthenticatedSession = {
  id: string;
  telegramUserId: string;
  expiresAt: Date | null;
  lastActivityAt: Date | null;
  revokedAt: Date | null;
};

const app = new Hono<{
  Bindings: Bindings;
  Variables: {
    session: AuthenticatedSession;
  };
}>();

// Session configuration
const SESSION_MAX_AGE_DAYS = 30;
const SESSION_IDLE_TIMEOUT_DAYS = 7;
const SESSION_ACTIVITY_UPDATE_INTERVAL_MINUTES = 15;

type SessionValidityFields = {
  expiresAt: Date | null;
  lastActivityAt: Date | null;
  revokedAt: Date | null;
};

// Generate a cryptographically secure session token
function generateSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

// Generate SHA-256 hash of a session token
async function hashSessionToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

// Check whether a session is invalid
function isSessionInvalid(
  session: SessionValidityFields,
  now: Date
): boolean {
  if (session.revokedAt !== null) {
    return true;
  }

  if (
    !session.expiresAt ||
    session.expiresAt.getTime() <= now.getTime()
  ) {
    return true;
  }

  const idleExpiration =
    now.getTime() -
    SESSION_IDLE_TIMEOUT_DAYS * 24 * 60 * 60 * 1000;

  if (
    !session.lastActivityAt ||
    session.lastActivityAt.getTime() <= idleExpiration
  ) {
    return true;
  }

  return false;
}

const sessionAuth = createMiddleware<{
  Bindings: Bindings;
  Variables: {
    session: AuthenticatedSession;
  };
}>(async (c, next) => {
  try {
    // دریافت توکن از هدر Authorization
    const authorization = c.req.header("Authorization");

    const sessionToken = authorization?.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!sessionToken) {
      return c.json(
        {
          success: false,
          message: "Authentication required",
        },
        401
      );
    }

    // محاسبه هش توکن
    const tokenHash = await hashSessionToken(sessionToken);

    const db = createDb(c.env.DB);

    // پیدا کردن نشست در دیتابیس
    const session = await db
      .select({
        id: schema.telegramMiniappSessions.id,
        telegramUserId:
          schema.telegramMiniappSessions.telegramUserId,
        expiresAt: schema.telegramMiniappSessions.expiresAt,
        lastActivityAt:
          schema.telegramMiniappSessions.lastActivityAt,
        revokedAt: schema.telegramMiniappSessions.revokedAt,
      })
      .from(schema.telegramMiniappSessions)
      .where(
        eq(schema.telegramMiniappSessions.tokenHash, tokenHash)
      )
      .limit(1)
      .get();

    if (!session) {
      return c.json(
        {
          success: false,
          message: "Invalid session",
        },
        401
      );
    }

    const now = new Date();

    // بررسی انقضا، عدم فعالیت و لغو نشست
    if (isSessionInvalid(session, now)) {
      return c.json(
        {
          success: false,
          message: "Session expired or revoked",
        },
        401
      );
    }

    // به‌روزرسانی زمان فعالیت حداکثر هر ۱۵ دقیقه
    const activityUpdateInterval =
      SESSION_ACTIVITY_UPDATE_INTERVAL_MINUTES * 60 * 1000;

    if (
      session.lastActivityAt &&
      now.getTime() - session.lastActivityAt.getTime() >=
        activityUpdateInterval
    ) {
      await db
        .update(schema.telegramMiniappSessions)
        .set({ lastActivityAt: now })
        .where(
          eq(schema.telegramMiniappSessions.id, session.id)
        );

      session.lastActivityAt = now;
    }

    // انتقال اطلاعات نشست معتبر به مسیر بعدی
    c.set("session", session);

    await next();
  } catch (error) {
    console.error("Session authentication error:", error);

    return c.json(
      {
        success: false,
        message: "Could not authenticate session",
      },
      500
    );
  }
});

// Generate a unique public ID for Telegram users
function generatePublicId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5));

  const suffix = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0")
  )
    .join("")
    .toUpperCase();

  return `ON-${suffix}`;
}

// CORS: اجازه ارتباط از دامنه Mini App
app.use(
  "*",
  cors({
    origin: ["https://aslekar-dv1.pages.dev"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  })
);

// Health Check
app.get("/health", (c) => {
  return c.json({
    success: true,
    service: c.env.APP_NAME,
    environment: c.env.APP_ENV,
    status: "online",
  });
});

// Database Connection Check
app.get("/health/database", async (c) => {
  try {
    const db = createDb(c.env.DB);
    await db.$client.prepare("SELECT 1").first();

    return c.json({
      success: true,
      database: "connected",
      status: "online",
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return c.json(
      {
        success: false,
        database: "disconnected",
        status: "error",
      },
      500
    );
  }
});

// دریافت قیمت پلن‌های تلگرام پریمیوم
app.get("/api/pricing/premium", async (c) => {

  try {
    const db = createDb(c.env.DB);

    const prices = await db
      .select({
        id: schema.premiumPricing.id,
        durationMonths: schema.premiumPricing.durationMonths,
        currencyCode: schema.premiumPricing.currencyCode,
        purchasePrice: schema.premiumPricing.purchasePrice,
        profitAmount: schema.premiumPricing.profitAmount,
      })
      .from(schema.premiumPricing)
      .where(
        and(
          eq(schema.premiumPricing.isActive, true),
          eq(schema.premiumPricing.currencyCode, "USDT")
        )
      )
      .orderBy(schema.premiumPricing.durationMonths)
      .all();

    return c.json({
      success: true,
      currency: "USDT",
      prices: prices.map((item) => ({
        id: item.id,
        durationMonths: item.durationMonths,
        currencyCode: item.currencyCode,
        purchasePrice: item.purchasePrice / 10000,
        profitAmount: item.profitAmount / 10000,
        sellPrice:
          (item.purchasePrice + item.profitAmount) / 10000,
      })),
    });
  } catch (error) {
    console.error("Premium pricing API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load premium prices",
      },
      500
    );
  }
});

// دریافت نرخ‌های منتخب ارز برای نمایش قیمت محصولات
app.get("/api/pricing/exchange-rates", async (c) => {
  try {
    const db = createDb(c.env.DB);
    const now = new Date();

    const selectedRates = await db
      .select({
        baseCurrencyCode: schema.exchangeRates.baseCurrencyCode,
        quoteCurrencyCode: schema.exchangeRates.quoteCurrencyCode,
        rateSide: schema.exchangeRates.rateSide,
        rateValue: schema.exchangeRates.rateValue,
        rateScale: schema.exchangeRates.rateScale,
        fetchedAt: schema.exchangeRates.fetchedAt,
        expiresAt: schema.exchangeRates.expiresAt,
      })
      .from(schema.exchangeRates)
      .where(
        and(
          eq(schema.exchangeRates.isSelected, true),
          or(
            and(
              eq(schema.exchangeRates.baseCurrencyCode, "USDT"),
              eq(schema.exchangeRates.quoteCurrencyCode, "TMN")
            ),
            and(
              eq(schema.exchangeRates.baseCurrencyCode, "GRAM"),
              eq(schema.exchangeRates.quoteCurrencyCode, "USDT")
            )
          ),
          or(
            isNull(schema.exchangeRates.expiresAt),
            gt(schema.exchangeRates.expiresAt, now)
          )
        )
      )
      .all();

    const getRate = (
      base: string,
      quote: string,
      side: "buy" | "sell"
    ) => {
      const item = selectedRates.find(
        (rate) =>
          rate.baseCurrencyCode === base &&
          rate.quoteCurrencyCode === quote &&
          rate.rateSide === side
      );

      if (!item || item.rateScale <= 0) {
        return null;
      }

      return {
        value: item.rateValue / item.rateScale,
        fetchedAt: item.fetchedAt,
        expiresAt: item.expiresAt,
      };
    };

    const rates = {
      usdtTmn: {
        buy: getRate("USDT", "TMN", "buy"),
        sell: getRate("USDT", "TMN", "sell"),
      },
      gramUsdt: {
        buy: getRate("GRAM", "USDT", "buy"),
        sell: getRate("GRAM", "USDT", "sell"),
      },
    };

    const complete =
      rates.usdtTmn.sell !== null &&
      rates.gramUsdt.sell !== null;

    return c.json({
      success: true,
      complete,
      rates,
      pricingRules: {
        toman: "productUsdtPrice * usdtTmn.sell.value",
        gram: "productUsdtPrice / gramUsdt.sell.value",
      },
      fetchedAt: now,
    });
  } catch (error) {
    console.error("Exchange rates API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load exchange rates",
      },
      500
    );
  }
});


// قیمت مرجع هر ستاره برای تبدیل قیمت محصولات
app.get("/api/pricing/stars", async (c) => {
  try {
    const db = createDb(c.env.DB);
    const reference = await getStarsReference(db);

    return c.json({
      success: true,
      reference,
    });
  } catch (error) {
    console.error("Stars reference API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not calculate Stars reference price",
      },
      503
    );
  }
});

// محاسبه قیمت سفارش واقعی Stars
app.get("/api/pricing/stars/order", async (c) => {
  const quantityParam = c.req.query("quantity");
  const quantity = Number(quantityParam);

  if (
    !quantityParam ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0
  ) {
    return c.json(
      {
        success: false,
        message: "Quantity must be a positive integer",
      },
      400
    );
  }

  try {
    const db = createDb(c.env.DB);
    const order = await getStarsOrderPrice(db, quantity);

    return c.json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Stars order pricing API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not calculate Stars order price",
      },
      503
    );
  }
});

// تبدیل قیمت تومانی محصول به تعداد Stars
app.get("/api/pricing/stars/convert", async (c) => {
  const amountParam = c.req.query("amount");
  const amount = Number(amountParam);

  if (
    !amountParam ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return c.json(
      {
        success: false,
        message: "Amount must be a positive number",
      },
      400
    );
  }

  try {
    const db = createDb(c.env.DB);
    const conversion = await getProductPriceInStars(db, amount);

    return c.json({
      success: true,
      conversion,
    });
  } catch (error) {
    console.error("Stars conversion API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not convert product price to Stars",
      },
      503
    );
  }
});

// تبدیل قیمت USDT محصول به تعداد Stars
app.get("/api/pricing/stars/convert-usdt", async (c) => {
  const amountParam = c.req.query("amount");
  const amount = Number(amountParam);

  if (
    !amountParam ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return c.json(
      {
        success: false,
        message: "Amount must be a positive number",
      },
      400
    );
  }

  try {
    const db = createDb(c.env.DB);

    const conversion = await getProductPriceInStarsUsdt(
      db,
      amount
    );

    return c.json({
      success: true,
      conversion,
    });
  } catch (error) {
    console.error(
      "USDT to Stars conversion API error:",
      error
    );

    return c.json(
      {
        success: false,
        message: "Could not convert USDT price to Stars",
      },
      503
    );
  }
});

// Telegram Mini App Authentication
app.post("/api/telegram/auth", async (c) => {
  let body: { initData?: unknown };

  try {
    body = await c.req.json<{ initData?: unknown }>();
  } catch {
    return c.json(
      { success: false, message: "Invalid request body" },
      400
    );
  }

  if (
    typeof body.initData !== "string" ||
    body.initData.length === 0
  ) {
    return c.json(
      { success: false, message: "Telegram init data is required" },
      400
    );
  }

  if (!c.env.TELEGRAM_BOT_TOKEN) {
    return c.json(
      {
        success: false,
        message: "Authentication service is not configured",
      },
      500
    );
  }

  const result = await safeValidate(
    body.initData,
    c.env.TELEGRAM_BOT_TOKEN,
    { expiresIn: 3600 }
  );

  if (!result.ok) {
    return c.json(
      {
        success: false,
        message: "Telegram authentication failed",
      },
      401
    );
  }

  const telegramUser = result.data.user;

  if (!telegramUser) {
    return c.json(
      {
        success: false,
        message: "Telegram user information is missing",
      },
      401
    );
  }

  try {
    const db = createDb(c.env.DB);
    const now = new Date();
    const telegramUserId = String(telegramUser.id);
    const profileHeaderImage =
      `${Math.floor(Math.random() * 18) + 1}.webp`;

    // ثبت یا به‌روزرسانی اطلاعات اصلی کاربر
    await db
      .insert(schema.telegramMiniappUsers)
      .values({
        telegramUserId,
        publicId: generatePublicId(),
        firstName: telegramUser.first_name ?? null,
        lastName: telegramUser.last_name ?? null,
        username: telegramUser.username ?? null,
        languageCode: telegramUser.language_code ?? null,
        photoUrl: telegramUser.photo_url ?? null,
        profileHeaderImage,
        isBot: telegramUser.is_bot ?? false,
        isPremium: telegramUser.is_premium ?? false,
        addedToAttachmentMenu:
          telegramUser.added_to_attachment_menu ?? false,
        allowsWriteToPm: telegramUser.allows_write_to_pm ?? false,
        firstSeenAt: now,
        lastSeenAt: now,
        profileUpdatedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: schema.telegramMiniappUsers.telegramUserId,
        set: {
          firstName: telegramUser.first_name ?? null,
          lastName: telegramUser.last_name ?? null,
          username: telegramUser.username ?? null,
          languageCode: telegramUser.language_code ?? null,
          photoUrl: telegramUser.photo_url ?? null,
          profileHeaderImage: sql`COALESCE(${schema.telegramMiniappUsers.profileHeaderImage}, ${profileHeaderImage})`,
          isBot: telegramUser.is_bot ?? false,
          isPremium: telegramUser.is_premium ?? false,
          addedToAttachmentMenu:
            telegramUser.added_to_attachment_menu ?? false,
          allowsWriteToPm: telegramUser.allows_write_to_pm ?? false,
          lastSeenAt: now,
          profileUpdatedAt: now,
          updatedAt: now,
        },
      });

    // تاریخ احراز هویت تلگرام
    const authDateValue = result.data.auth_date;

    const authDate =
      authDateValue instanceof Date
        ? Math.floor(authDateValue.getTime() / 1000)
        : typeof authDateValue === "number"
          ? authDateValue
          : null;

    // ساخت توکن امن نشست
    const sessionId = generateSessionToken();

    // محاسبه هش توکن برای ذخیره در دیتابیس
    const tokenHash = await hashSessionToken(sessionId);

    // تعیین حداکثر عمر نشست: ۳۰ روز
    const expiresAt = new Date(
      now.getTime() +
        SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000
    );

    // ساخت شناسه داخلی نشست
    const sessionRowId = crypto.randomUUID();

    // محاسبه مرز زمانی نشست‌های فعال
    const idleExpiration =
      now.getTime() -
      SESSION_IDLE_TIMEOUT_DAYS * 24 * 60 * 60 * 1000;

    // مرحله اول: باطل کردن نشست‌های قدیمی‌تر
    // فقط چهار نشست فعال و جدیدتر حفظ می‌شوند.
    const revokeOldSessions = c.env.DB.prepare(`
      UPDATE telegram_miniapp_sessions
      SET revoked_at = ?
      WHERE id IN (
        SELECT id
        FROM telegram_miniapp_sessions
        WHERE telegram_user_id = ?
          AND revoked_at IS NULL
          AND expires_at > ?
          AND last_activity_at > ?
        ORDER BY created_at DESC, id DESC
        LIMIT -1 OFFSET 4
      )
    `).bind(
      now.getTime(),
      telegramUserId,
      now.getTime(),
      idleExpiration
    );

    // مرحله دوم: ثبت نشست جدید
    const insertNewSession = c.env.DB.prepare(`
      INSERT INTO telegram_miniapp_sessions (
        id,
        telegram_user_id,
        token_hash,
        last_activity_at,
        expires_at,
        auth_date,
        can_send_after,
        query_id,
        start_param,
        chat_instance,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      sessionRowId,
      telegramUserId,
      tokenHash,
      now.getTime(),
      expiresAt.getTime(),
      authDate,
      result.data.can_send_after ?? null,
      result.data.query_id ?? null,
      result.data.start_param ?? null,
      result.data.chat_instance ?? null,
      now.getTime()
    );

    // اجرای اتمیک هر دو عملیات در D1
    await c.env.DB.batch([
      revokeOldSessions,
      insertNewSession,
    ]);

    return c.json({
      success: true,
      authenticated: true,
      sessionId,
      user: {
        id: telegramUser.id,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name,
        username: telegramUser.username,
        languageCode: telegramUser.language_code,
        isPremium: telegramUser.is_premium,
        isBot: telegramUser.is_bot,
        photoUrl: telegramUser.photo_url,
        allowsWriteToPm: telegramUser.allows_write_to_pm,
        addedToAttachmentMenu:
          telegramUser.added_to_attachment_menu,
      },
      authDate,
    });
  } catch (error) {
    console.error("Telegram authentication database error:", error);

    return c.json(
      {
        success: false,
        message: "Could not save authentication data",
      },
      500
    );
  }
});

// دریافت اطلاعات پروفایل کاربر
app.use("/api/profile", sessionAuth);
app.use("/api/wallet", sessionAuth);

app.get("/api/profile", async (c) => {
  try {
    // دریافت نشست تأییدشده توسط Middleware مرکزی
    const session = c.get("session");

    const db = createDb(c.env.DB);

    // دریافت اطلاعات اصلی پروفایل از دیتابیس
    const profile = await db
      .select({
        telegramUserId: schema.telegramMiniappUsers.telegramUserId,
        publicId: schema.telegramMiniappUsers.publicId,
        firstName: schema.telegramMiniappUsers.firstName,
        lastName: schema.telegramMiniappUsers.lastName,
        username: schema.telegramMiniappUsers.username,
        languageCode: schema.telegramMiniappUsers.languageCode,
        photoUrl: schema.telegramMiniappUsers.photoUrl,
        profileHeaderImage:
          schema.telegramMiniappUsers.profileHeaderImage,
        isPremium: schema.telegramMiniappUsers.isPremium,
        createdAt: schema.telegramMiniappUsers.createdAt,
      })
      .from(schema.telegramMiniappUsers)
      .where(
        eq(
          schema.telegramMiniappUsers.telegramUserId,
          session.telegramUserId
        )
      )
      .limit(1)
      .get();

    if (!profile) {
      return c.json(
        { success: false, message: "User profile not found" },
        404
      );
    }

    // بررسی مالک اصلی بودن حساب تلگرام
    const telegramAccount = await db
      .select({
        accountType: schema.telegramAccounts.accountType,
        status: schema.telegramAccounts.status,
      })
      .from(schema.telegramAccounts)
      .where(
        eq(
          schema.telegramAccounts.telegramUserId,
          session.telegramUserId
        )
      )
      .limit(1)
      .get();

    const isOwner =
      telegramAccount?.accountType === "owner" &&
      telegramAccount?.status === "active";

    return c.json({
      success: true,
      profile: {
        ...profile,
        isOwner,
      },
    });
  } catch (error) {
    console.error("Profile API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load profile",
      },
      500
    );
  }
});

// دریافت اطلاعات کیف پول کاربر
app.get("/api/wallet", async (c) => {
  try {
    // دریافت نشست تأییدشده توسط Middleware مرکزی
    const session = c.get("session");

    const db = createDb(c.env.DB);

    // پیدا کردن کیف پول کاربر
    const wallet = await db
      .select()
      .from(schema.wallets)
      .where(
        eq(schema.wallets.telegramUserId, session.telegramUserId)
      )
      .limit(1)
      .get();

    // اگر کیف پولی وجود نداشته باشد، همه موجودی‌ها صفر هستند
    if (!wallet) {
      return c.json({
        success: true,
        wallet: {
          currency: null,
          balance: 0,
          giftBalance: 0,
          refundBalance: 0,
          purchasedBalance: 0,
        },
        transactions: [],
      });
    }

    // دریافت شش تراکنش آخر همین کیف پول
    const transactions = await db
      .select({
        id: schema.walletTransactions.id,
        balanceType: schema.walletTransactions.balanceType,
        amount: schema.walletTransactions.amount,
        sourceType: schema.walletTransactions.sourceType,
        description: schema.walletTransactions.description,
        orderId: schema.walletTransactions.orderId,
        createdAt: schema.walletTransactions.createdAt,
      })
      .from(schema.walletTransactions)
      .where(
        and(
          eq(schema.walletTransactions.walletId, wallet.id),
          eq(
            schema.walletTransactions.telegramUserId,
            session.telegramUserId
          )
        )
      )
      .orderBy(desc(schema.walletTransactions.createdAt))
      .limit(6)
      .all();

    const giftBalance = Number(wallet.giftBalance ?? 0);
    const refundBalance = Number(wallet.refundBalance ?? 0);
    const purchasedBalance = Number(wallet.purchasedBalance ?? 0);

    return c.json({
      success: true,
      wallet: {
        currency: wallet.currency,
        balance:
          giftBalance + refundBalance + purchasedBalance,
        giftBalance,
        refundBalance,
        purchasedBalance,
      },
      transactions,
    });
  } catch (error) {
    console.error("Wallet API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load wallet",
      },
      500
    );
  }
});

export default {
  fetch: app.fetch,

  async scheduled(
    controller: ScheduledController,
    env: Bindings
  ) {
    try {
      console.log(
        "Pricing update started:",
        controller.cron,
        new Date(controller.scheduledTime).toISOString()
      );

      const db = createDb(env.DB);

      const pricingResult = await collectPricingRates();

      const saveResult = await persistPricingRates(
        db,
        pricingResult
      );

      console.log(
        "Pricing update completed:",
        JSON.stringify(saveResult)
      );

      if (!saveResult.success) {
        throw new Error("No exchange rates were saved");
      }
    } catch (error) {
      console.error("Scheduled pricing update failed:", error);
      throw error;
    }
  },
};

export type App = typeof app;

