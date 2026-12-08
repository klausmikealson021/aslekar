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
import administration from "./modules/administration/index.js";
import type {
  D1Database,
  D1PreparedStatement,
  ScheduledController,
} from "@cloudflare/workers-types";
import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";

type Bindings = {
  TELEGRAM_BOT_API_SECRET: string;
  ADMIN_BOT_API_SECRET: string;
  DB: D1Database;
  APP_ENV: "development" | "production";
  APP_NAME: string;
  OWNER_TELEGRAM_ID: string;
  JWT_SECRET: string;
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_BOT_USERNAME: string;
  GIFT_SYNC_SECRET: string;
  PAYMENT_TMN_CARD_NUMBER: string;
  PAYMENT_TMN_CARDHOLDER: string;
  PAYMENT_GRAM_WALLET_ADDRESS: string;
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

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

// Generate SHA-256 hash of a session token
async function hashSessionToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

// Check whether a session is invalid
function isSessionInvalid(session: SessionValidityFields, now: Date): boolean {
  if (session.revokedAt !== null) {
    return true;
  }

  if (!session.expiresAt || session.expiresAt.getTime() <= now.getTime()) {
    return true;
  }

  const idleExpiration =
    now.getTime() - SESSION_IDLE_TIMEOUT_DAYS * 24 * 60 * 60 * 1000;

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
        401,
      );
    }

    // محاسبه هش توکن
    const tokenHash = await hashSessionToken(sessionToken);

    const db = createDb(c.env.DB);

    // پیدا کردن نشست در دیتابیس
    const session = await db
      .select({
        id: schema.telegramMiniappSessions.id,
        telegramUserId: schema.telegramMiniappSessions.telegramUserId,
        expiresAt: schema.telegramMiniappSessions.expiresAt,
        lastActivityAt: schema.telegramMiniappSessions.lastActivityAt,
        revokedAt: schema.telegramMiniappSessions.revokedAt,
      })
      .from(schema.telegramMiniappSessions)
      .where(eq(schema.telegramMiniappSessions.tokenHash, tokenHash))
      .limit(1)
      .get();

    if (!session) {
      return c.json(
        {
          success: false,
          message: "Invalid session",
        },
        401,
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
        401,
      );
    }

    // به‌روزرسانی زمان فعالیت حداکثر هر ۱۵ دقیقه
    const activityUpdateInterval =
      SESSION_ACTIVITY_UPDATE_INTERVAL_MINUTES * 60 * 1000;

    if (
      session.lastActivityAt &&
      now.getTime() - session.lastActivityAt.getTime() >= activityUpdateInterval
    ) {
      await db
        .update(schema.telegramMiniappSessions)
        .set({ lastActivityAt: now })
        .where(eq(schema.telegramMiniappSessions.id, session.id));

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
      500,
    );
  }
});

// Authenticate requests from the Telegram Bot Worker
const telegramBotAuth = createMiddleware<{
  Bindings: Bindings;
}>(async (c, next) => {
  const secret = c.env.TELEGRAM_BOT_API_SECRET;
  const authorization = c.req.header("Authorization");

  if (!secret || !authorization || authorization !== `Bearer ${secret}`) {
    return c.json(
      {
        success: false,
        message: "Unauthorized",
      },
      401,
    );
  }

  await next();
});

// Generate a unique public ID for Telegram users
function generatePublicId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5));

  const suffix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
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
  }),
);

// Authenticate Telegram Bot Worker on internal API routes
app.use("/internal/telegram-bot/*", telegramBotAuth);

// Admin Bot internal routes
app.route("/internal/admin", administration);

// ==========================================
// TELEGRAM BOT SUBSCRIBER TRACKING
// ==========================================

app.post("/internal/telegram-bot/subscribers/upsert", async (c) => {
  let body: {
    telegramUserId?: unknown;
    chatId?: unknown;
    username?: unknown;
    firstName?: unknown;
    lastName?: unknown;
    languageCode?: unknown;
    isMessage?: unknown;
  };

  try {
    body = await c.req.json();
  } catch {
    return c.json({ success: false, message: "Invalid request body" }, 400);
  }

  const telegramUserId = String(body.telegramUserId ?? "").trim();

  const chatId = String(body.chatId ?? "").trim();

  const optionalString = (value: unknown, maxLength: number): string | null => {
    if (typeof value !== "string") return null;

    const result = value.trim();

    return result ? result.slice(0, maxLength) : null;
  };

  const username = optionalString(body.username, 64);
  const firstName = optionalString(body.firstName, 128);
  const lastName = optionalString(body.lastName, 128);
  const languageCode = optionalString(body.languageCode, 16);

  const isMessage = body.isMessage === true;

  if (
    !/^\d+$/.test(telegramUserId) ||
    !/^-?\d+$/.test(chatId) ||
    typeof body.isMessage !== "boolean"
  ) {
    return c.json({ success: false, message: "Invalid subscriber data" }, 400);
  }

  const now = new Date();

  try {
    const db = createDb(c.env.DB);
    const users = schema.telegramMiniappUsers;

    await db
      .insert(users)
      .values({
        telegramUserId,
        publicId: generatePublicId(),

        firstName,
        lastName,
        username,
        languageCode,

        botChatId: chatId,
        botStartedAt: now,
        botLastSeenAt: now,
        botLastMessageAt: isMessage ? now : null,
        botBlockedAt: null,
        botStatus: "active",

        firstSeenAt: now,
        lastSeenAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: users.telegramUserId,
        set: {
          firstName: sql`
              COALESCE(excluded.first_name, ${users.firstName})
            `,
          lastName: sql`
              COALESCE(excluded.last_name, ${users.lastName})
            `,
          username: sql`
              COALESCE(excluded.username, ${users.username})
            `,
          languageCode: sql`
              COALESCE(excluded.language_code, ${users.languageCode})
            `,

          botChatId: chatId,

          botStartedAt: sql`
              COALESCE(${users.botStartedAt}, excluded.bot_started_at)
            `,

          botLastSeenAt: now,

          botLastMessageAt: isMessage
            ? sql`excluded.bot_last_message_at`
            : users.botLastMessageAt,

          botBlockedAt: null,
          botStatus: "active",

          updatedAt: now,
        },
      });

    return c.json({
      success: true,
      message: "Subscriber tracked",
    });
  } catch (error) {
    console.error("Telegram subscriber tracking failed:", error);

    return c.json(
      {
        success: false,
        message: "Could not track subscriber",
      },
      500,
    );
  }
});

// ==========================================
// TELEGRAM RECEIPT UPLOAD API
// ==========================================

// 1. اعتبارسنجی توکن و ایجاد وضعیت انتظار پایدار
app.post("/internal/telegram-bot/receipts/validate", async (c) => {
  try {
    const body = await c.req.json<{
      token?: string;
      telegramUserId?: string | number;
    }>();

    const token = body.token?.trim();
    const telegramUserId = String(body.telegramUserId ?? "").trim();

    if (
      !token ||
      !/^[a-fA-F0-9]{48}$/.test(token) ||
      !/^\d+$/.test(telegramUserId)
    ) {
      return c.json({ success: false, message: "Invalid request" }, 400);
    }

    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(token),
    );

    const tokenHash = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    const now = Date.now();

    const result = await c.env.DB.prepare(
      `
      SELECT
        t.id AS receiptTokenId,
        t.order_id AS orderId,
        t.payment_id AS paymentId,
        t.telegram_user_id AS telegramUserId,
        t.expires_at AS tokenExpiresAt,
        t.used_at AS usedAt,
        t.revoked_at AS revokedAt,

        o.order_number AS orderNumber,
        o.status AS orderStatus,
        o.currency_code AS orderCurrencyCode,
        o.total_amount AS totalAmount,
        o.expires_at AS orderExpiresAt,

        p.status AS paymentStatus,
        p.amount AS paymentAmount,
        p.currency_code AS paymentCurrencyCode,
        p.proof_file_key AS proofFileKey

      FROM order_receipt_tokens t

      INNER JOIN orders o
        ON o.id = t.order_id

      INNER JOIN payments p
        ON p.id = t.payment_id

      WHERE t.token_hash = ?
        AND t.telegram_user_id = ?
        AND p.telegram_user_id = o.telegram_user_id
        AND p.order_id = o.id

      LIMIT 1
    `,
    )
      .bind(tokenHash, telegramUserId)
      .first<{
        receiptTokenId: string;
        orderId: string;
        paymentId: string;
        telegramUserId: string;
        tokenExpiresAt: number;
        usedAt: number | null;
        revokedAt: number | null;
        orderNumber: string;
        orderStatus: string;
        orderCurrencyCode: string;
        totalAmount: number;
        orderExpiresAt: number | null;
        paymentStatus: string;
        paymentAmount: number;
        paymentCurrencyCode: string;
        proofFileKey: string | null;
      }>();

    if (!result) {
      return c.json({ success: false, message: "Invalid receipt token" }, 404);
    }

    if (
      result.usedAt !== null ||
      result.revokedAt !== null ||
      result.tokenExpiresAt <= now
    ) {
      return c.json(
        { success: false, message: "Receipt token expired or unavailable" },
        410,
      );
    }

    if (
      result.orderStatus !== "pending_payment" ||
      (result.orderExpiresAt !== null && result.orderExpiresAt <= now)
    ) {
      return c.json(
        { success: false, message: "Order is not available for payment" },
        409,
      );
    }

    if (
      result.paymentStatus !== "pending" &&
      result.paymentStatus !== "rejected"
    ) {
      return c.json(
        { success: false, message: "Payment is not available" },
        409,
      );
    }

    if (result.proofFileKey !== null) {
      return c.json(
        { success: false, message: "A receipt has already been submitted" },
        409,
      );
    }

    const pendingExpiresAt = Math.min(
      result.tokenExpiresAt,
      result.orderExpiresAt ?? result.tokenExpiresAt,
    );

    const paymentDetails =
      result.paymentCurrencyCode === "TMN"
        ? {
            method: "card_to_card",
            cardNumber: c.env.PAYMENT_TMN_CARD_NUMBER,
            cardholder: c.env.PAYMENT_TMN_CARDHOLDER,
          }
        : result.paymentCurrencyCode === "GRAM"
          ? {
              method: "crypto",
              walletAddress: c.env.PAYMENT_GRAM_WALLET_ADDRESS,
              memo: `Order ${result.orderNumber}`,
            }
          : null;

    await c.env.DB.prepare(
      `
      INSERT INTO telegram_bot_pending_receipts (
        id,
        receipt_token_id,
        payment_id,
        order_id,
        telegram_user_id,
        expires_at,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)

      ON CONFLICT(telegram_user_id)
      DO UPDATE SET
        id = excluded.id,
        receipt_token_id = excluded.receipt_token_id,
        payment_id = excluded.payment_id,
        order_id = excluded.order_id,
        expires_at = excluded.expires_at,
        created_at = excluded.created_at
    `,
    )
      .bind(
        crypto.randomUUID(),
        result.receiptTokenId,
        result.paymentId,
        result.orderId,
        telegramUserId,
        pendingExpiresAt,
        now,
      )
      .run();

    return c.json({
      success: true,
      data: {
        order: {
          id: result.orderId,
          orderNumber: result.orderNumber,
          status: result.orderStatus,
          currencyCode: result.orderCurrencyCode,
          totalAmount: result.totalAmount,
        },
        payment: {
          id: result.paymentId,
          status: result.paymentStatus,
          amount: result.paymentAmount,
          currencyCode: result.paymentCurrencyCode,
        },
        paymentDetails,
        receiptToken: {
          id: result.receiptTokenId,
          expiresAt: pendingExpiresAt,
        },
      },
    });
  } catch (error) {
    console.error("Telegram receipt validation failed:", error);

    return c.json({ success: false, message: "Internal server error" }, 500);
  }
});

// 2. دریافت وضعیت انتظار رسید بدون نیاز به توکن
app.post("/internal/telegram-bot/receipts/pending", async (c) => {
  try {
    const body = await c.req.json<{
      telegramUserId?: string | number;
    }>();

    const telegramUserId = String(body.telegramUserId ?? "").trim();

    if (!/^\d+$/.test(telegramUserId)) {
      return c.json(
        { success: false, message: "Invalid Telegram user ID" },
        400,
      );
    }

    const now = Date.now();

    const pending = await c.env.DB.prepare(
      `
      SELECT
        pending.payment_id AS paymentId,
        pending.order_id AS orderId,
        pending.expires_at AS pendingExpiresAt,

        t.id AS receiptTokenId,
        t.expires_at AS tokenExpiresAt,
        t.used_at AS usedAt,
        t.revoked_at AS revokedAt,

        p.status AS paymentStatus,
        p.amount AS paymentAmount,
        p.currency_code AS paymentCurrencyCode,
        p.proof_file_key AS proofFileKey,

        o.order_number AS orderNumber,
        o.status AS orderStatus,
        o.currency_code AS orderCurrencyCode,
        o.total_amount AS totalAmount,
        o.expires_at AS orderExpiresAt

      FROM telegram_bot_pending_receipts pending

      INNER JOIN order_receipt_tokens t
        ON t.id = pending.receipt_token_id

      INNER JOIN payments p
        ON p.id = pending.payment_id

      INNER JOIN orders o
        ON o.id = pending.order_id

      WHERE pending.telegram_user_id = ?
        AND pending.expires_at > ?
        AND t.telegram_user_id = pending.telegram_user_id
        AND t.payment_id = pending.payment_id
        AND t.order_id = pending.order_id
        AND p.telegram_user_id = pending.telegram_user_id
        AND p.order_id = pending.order_id

      LIMIT 1
    `,
    )
      .bind(telegramUserId, now)
      .first<{
        paymentId: string;
        orderId: string;
        pendingExpiresAt: number;
        receiptTokenId: string;
        tokenExpiresAt: number;
        usedAt: number | null;
        revokedAt: number | null;
        paymentStatus: string;
        paymentAmount: number;
        paymentCurrencyCode: string;
        proofFileKey: string | null;
        orderNumber: string;
        orderStatus: string;
        orderCurrencyCode: string;
        totalAmount: number;
        orderExpiresAt: number | null;
      }>();

    if (!pending) {
      return c.json({
        success: true,
        data: {
          pending: false,
        },
      });
    }

    const unavailable =
      pending.usedAt !== null ||
      pending.revokedAt !== null ||
      pending.tokenExpiresAt <= now ||
      pending.pendingExpiresAt <= now ||
      pending.orderStatus !== "pending_payment" ||
      (pending.orderExpiresAt !== null && pending.orderExpiresAt <= now) ||
      (pending.paymentStatus !== "pending" &&
        pending.paymentStatus !== "rejected") ||
      pending.proofFileKey !== null;

    if (unavailable) {
      await c.env.DB.prepare(
        `
        DELETE FROM telegram_bot_pending_receipts
        WHERE receipt_token_id = ?
          AND telegram_user_id = ?
      `,
      )
        .bind(pending.receiptTokenId, telegramUserId)
        .run();

      return c.json({
        success: true,
        data: {
          pending: false,
        },
      });
    }

    return c.json({
      success: true,
      data: {
        pending: true,
        expiresAt: pending.pendingExpiresAt,
        order: {
          id: pending.orderId,
          orderNumber: pending.orderNumber,
          status: pending.orderStatus,
          currencyCode: pending.orderCurrencyCode,
          totalAmount: pending.totalAmount,
        },
        payment: {
          id: pending.paymentId,
          status: pending.paymentStatus,
          amount: pending.paymentAmount,
          currencyCode: pending.paymentCurrencyCode,
        },
      },
    });
  } catch (error) {
    console.error("Telegram pending receipt lookup failed:", error);

    return c.json({ success: false, message: "Internal server error" }, 500);
  }
});

// 3. ثبت نهایی رسید آرشیوشده در تلگرام
// در این مسیر دیگر توکن خام دریافت نمی‌شود.
app.post("/internal/telegram-bot/receipts/submit", async (c) => {
  try {
    const body = await c.req.json<{
      telegramUserId?: string | number;
      fileId?: string;
      fileUniqueId?: string;
      archiveChatId?: string | number;
      archiveMessageId?: number;
    }>();

    const telegramUserId = String(body.telegramUserId ?? "").trim();
    const fileId = body.fileId?.trim();
    const fileUniqueId = body.fileUniqueId?.trim();
    const archiveChatId = String(body.archiveChatId ?? "").trim();
    const archiveMessageId = body.archiveMessageId;

    if (
      !/^\d+$/.test(telegramUserId) ||
      !fileId ||
      fileId.length > 512 ||
      !fileUniqueId ||
      fileUniqueId.length > 256 ||
      !/^-?\d+$/.test(archiveChatId) ||
      typeof archiveMessageId !== "number" ||
      !Number.isSafeInteger(archiveMessageId) ||
      archiveMessageId <= 0
    ) {
      return c.json(
        { success: false, message: "Invalid receipt submission" },
        400,
      );
    }

    const now = Date.now();

    const pending = await c.env.DB.prepare(
      `
      SELECT
        pending.receipt_token_id AS tokenId,
        pending.payment_id AS paymentId,
        pending.order_id AS orderId,

        t.expires_at AS tokenExpiresAt,
        t.used_at AS usedAt,
        t.revoked_at AS revokedAt,

        p.status AS paymentStatus,
        p.proof_file_key AS proofFileKey,

        o.status AS orderStatus,
        o.expires_at AS orderExpiresAt

      FROM telegram_bot_pending_receipts pending

      INNER JOIN order_receipt_tokens t
        ON t.id = pending.receipt_token_id

      INNER JOIN payments p
        ON p.id = pending.payment_id

      INNER JOIN orders o
        ON o.id = pending.order_id

      WHERE pending.telegram_user_id = ?
        AND pending.expires_at > ?
        AND t.telegram_user_id = pending.telegram_user_id
        AND t.payment_id = pending.payment_id
        AND t.order_id = pending.order_id
        AND p.telegram_user_id = pending.telegram_user_id
        AND p.order_id = pending.order_id

      LIMIT 1
    `,
    )
      .bind(telegramUserId, now)
      .first<{
        tokenId: string;
        paymentId: string;
        orderId: string;
        tokenExpiresAt: number;
        usedAt: number | null;
        revokedAt: number | null;
        paymentStatus: string;
        proofFileKey: string | null;
        orderStatus: string;
        orderExpiresAt: number | null;
      }>();

    if (!pending) {
      return c.json(
        { success: false, message: "No active receipt upload session" },
        404,
      );
    }

    if (
      pending.usedAt !== null ||
      pending.revokedAt !== null ||
      pending.tokenExpiresAt <= now ||
      pending.orderStatus !== "pending_payment" ||
      (pending.orderExpiresAt !== null && pending.orderExpiresAt <= now)
    ) {
      return c.json(
        { success: false, message: "Receipt session expired or unavailable" },
        410,
      );
    }

    if (
      pending.paymentStatus !== "pending" &&
      pending.paymentStatus !== "rejected"
    ) {
      return c.json(
        { success: false, message: "Payment cannot accept a receipt" },
        409,
      );
    }

    if (pending.proofFileKey !== null) {
      return c.json(
        { success: false, message: "A receipt has already been submitted" },
        409,
      );
    }

    // تمام شرایط مهم در خود SQL نیز دوباره بررسی می‌شوند.
    // D1 batch عملیات زیر را در یک تراکنش اجرا می‌کند.
    await c.env.DB.batch([
      // ثبت اطلاعات رسید و تغییر وضعیت پرداخت
      c.env.DB.prepare(
        `
        UPDATE payments

        SET
          status = 'submitted',
          proof_file_key = ?,
          proof_file_unique_id = ?,
          proof_telegram_chat_id = ?,
          proof_telegram_message_id = ?,
          proof_telegram_user_id = ?,
          proof_received_at = ?,
          updated_at = ?

        WHERE id = ?
          AND telegram_user_id = ?
          AND status IN ('pending', 'rejected')
          AND proof_file_key IS NULL

          AND EXISTS (
            SELECT 1

            FROM telegram_bot_pending_receipts pending

            INNER JOIN order_receipt_tokens t
              ON t.id = pending.receipt_token_id

            INNER JOIN orders o
              ON o.id = pending.order_id

            WHERE pending.receipt_token_id = ?
              AND pending.telegram_user_id = ?
              AND pending.payment_id = payments.id
              AND pending.order_id = o.id
              AND pending.expires_at > ?

              AND t.telegram_user_id = ?
              AND t.payment_id = payments.id
              AND t.order_id = o.id
              AND t.used_at IS NULL
              AND t.revoked_at IS NULL
              AND t.expires_at > ?

              AND o.status = 'pending_payment'
              AND (
                o.expires_at IS NULL
                OR o.expires_at > ?
              )
          )
      `,
      ).bind(
        fileId,
        fileUniqueId,
        archiveChatId,
        archiveMessageId,
        telegramUserId,
        now,
        now,
        pending.paymentId,
        telegramUserId,
        pending.tokenId,
        telegramUserId,
        now,
        telegramUserId,
        now,
        now,
      ),

      // مصرف یک‌باره توکن فقط پس از ثبت موفق رسید
      c.env.DB.prepare(
        `
        UPDATE order_receipt_tokens

        SET used_at = ?

        WHERE id = ?
          AND telegram_user_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
          AND expires_at > ?

          AND EXISTS (
            SELECT 1

            FROM payments p

            INNER JOIN orders o
              ON o.id = p.order_id

            WHERE p.id = ?
              AND p.status = 'submitted'
              AND p.proof_file_key = ?
              AND p.proof_file_unique_id = ?
              AND p.proof_telegram_user_id = ?
              AND o.status = 'pending_payment'
              AND (
                o.expires_at IS NULL
                OR o.expires_at > ?
              )
          )
      `,
      ).bind(
        now,
        pending.tokenId,
        telegramUserId,
        now,
        pending.paymentId,
        fileId,
        fileUniqueId,
        telegramUserId,
        now,
      ),

      // ثبت رویداد پرداخت
      c.env.DB.prepare(
        `
        INSERT INTO payment_events (
          id,
          payment_id,
          event_type,
          previous_status,
          new_status,
          description,
          metadata,
          created_at
        )

        SELECT
          ?,
          ?,
          'receipt_submitted',
          ?,
          'submitted',
          'Receipt image archived in Telegram',
          ?,
          ?

        WHERE EXISTS (
          SELECT 1

          FROM order_receipt_tokens t

          INNER JOIN payments p
            ON p.id = t.payment_id

          WHERE t.id = ?
            AND t.used_at = ?
            AND p.status = 'submitted'
            AND p.proof_file_key = ?
            AND p.proof_file_unique_id = ?
        )
      `,
      ).bind(
        crypto.randomUUID(),
        pending.paymentId,
        pending.paymentStatus,
        JSON.stringify({
          archiveChatId,
          archiveMessageId,
          fileUniqueId,
        }),
        now,
        pending.tokenId,
        now,
        fileId,
        fileUniqueId,
      ),

      // حذف وضعیت انتظار پس از مصرف موفق توکن
      c.env.DB.prepare(
        `
        DELETE FROM telegram_bot_pending_receipts

        WHERE receipt_token_id = ?
          AND telegram_user_id = ?

          AND EXISTS (
            SELECT 1
            FROM order_receipt_tokens t

            WHERE t.id = ?
              AND t.used_at = ?
          )
      `,
      ).bind(pending.tokenId, telegramUserId, pending.tokenId, now),
    ]);

    // تأیید نهایی نتیجه ثبت در دیتابیس
    const confirmed = await c.env.DB.prepare(
      `
      SELECT
        p.status AS status,
        p.proof_file_key AS proofFileKey,
        p.proof_file_unique_id AS proofFileUniqueId,
        p.proof_telegram_user_id AS proofTelegramUserId,
        t.used_at AS tokenUsedAt

      FROM payments p

      INNER JOIN order_receipt_tokens t
        ON t.payment_id = p.id

      WHERE p.id = ?
        AND t.id = ?
    `,
    )
      .bind(pending.paymentId, pending.tokenId)
      .first<{
        status: string;
        proofFileKey: string | null;
        proofFileUniqueId: string | null;
        proofTelegramUserId: string | null;
        tokenUsedAt: number | null;
      }>();

    if (
      confirmed?.status !== "submitted" ||
      confirmed.proofFileKey !== fileId ||
      confirmed.proofFileUniqueId !== fileUniqueId ||
      confirmed.proofTelegramUserId !== telegramUserId ||
      confirmed.tokenUsedAt !== now
    ) {
      return c.json(
        {
          success: false,
          message: "Receipt submission could not be completed",
        },
        409,
      );
    }

    return c.json({
      success: true,
      message: "Receipt submitted successfully",
      data: {
        paymentId: pending.paymentId,
        orderId: pending.orderId,
        status: "submitted",
      },
    });
  } catch (error) {
    console.error("Telegram receipt submission failed:", error);

    return c.json({ success: false, message: "Internal server error" }, 500);
  }
});

// ==========================================
// TELEGRAM RECEIPT REJECTION
// ==========================================

app.post("/internal/telegram-bot/orders/:orderId/reject", async (c) => {
  try {
    const body = await c.req.json<{
      ownerTelegramUserId?: string | number;
      reason?: string;
    }>();

    const ownerTelegramUserId = String(body.ownerTelegramUserId ?? "").trim();

    const reason = body.reason?.trim() ?? "";
    const orderId = c.req.param("orderId");

    if (
      !/^\d+$/.test(ownerTelegramUserId) ||
      ownerTelegramUserId !== c.env.OWNER_TELEGRAM_ID ||
      !reason ||
      reason.length > 500
    ) {
      return c.json(
        { success: false, message: "Invalid rejection request" },
        400,
      );
    }

    const now = Date.now();

    const order = await c.env.DB.prepare(
      `
      SELECT
        o.id AS orderId,
        o.order_number AS orderNumber,
        o.telegram_user_id AS customerTelegramUserId,
        o.status AS orderStatus,
        p.id AS paymentId,
        p.status AS paymentStatus
      FROM orders o
      INNER JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
      LIMIT 1
    `,
    )
      .bind(orderId)
      .first<{
        orderId: string;
        orderNumber: string;
        customerTelegramUserId: string;
        orderStatus: string;
        paymentId: string;
        paymentStatus: string;
      }>();

    if (!order) {
      return c.json({ success: false, message: "Order not found" }, 404);
    }

    if (
      order.orderStatus !== "pending_payment" ||
      order.paymentStatus !== "submitted"
    ) {
      return c.json(
        { success: false, message: "Order is not awaiting receipt review" },
        409,
      );
    }

    const metadata = JSON.stringify({
      reason,
      ownerTelegramUserId,
    });

    await c.env.DB.batch([
      c.env.DB.prepare(
        `
        UPDATE payments
        SET
          status = 'rejected',
          reviewed_by = ?,
          reviewed_at = ?,
          admin_note = ?,
          updated_at = ?
        WHERE id = ?
          AND status = 'submitted'
          AND EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
              AND orders.status = 'pending_payment'
          )
      `,
      ).bind(ownerTelegramUserId, now, reason, now, order.paymentId),

      c.env.DB.prepare(
        `
        UPDATE orders
        SET
          status = 'cancelled',
          cancelled_at = ?,
          admin_note = ?,
          updated_at = ?
        WHERE id = ?
          AND status = 'pending_payment'
          AND EXISTS (
            SELECT 1 FROM payments
            WHERE payments.order_id = orders.id
              AND payments.status = 'rejected'
              AND payments.reviewed_by = ?
              AND payments.reviewed_at = ?
          )
      `,
      ).bind(now, reason, now, order.orderId, ownerTelegramUserId, now),

      c.env.DB.prepare(
        `
        INSERT INTO order_status_history (
          id,
          order_id,
          previous_status,
          new_status,
          changed_by,
          description,
          metadata,
          created_at
        )
        SELECT ?, ?, 'pending_payment', 'cancelled', ?, ?, ?, ?
        WHERE EXISTS (
          SELECT 1 FROM orders
          WHERE id = ? AND status = 'cancelled'
            AND cancelled_at = ?
        )
      `,
      ).bind(
        crypto.randomUUID(),
        order.orderId,
        ownerTelegramUserId,
        reason,
        metadata,
        now,
        order.orderId,
        now,
      ),

      c.env.DB.prepare(
        `
        INSERT INTO payment_events (
          id,
          payment_id,
          event_type,
          previous_status,
          new_status,
          actor_telegram_user_id,
          description,
          metadata,
          created_at
        )
        SELECT ?, ?, 'receipt_rejected', 'submitted', 'rejected',
          ?, ?, ?, ?
        WHERE EXISTS (
          SELECT 1 FROM payments
          WHERE id = ? AND status = 'rejected'
            AND reviewed_at = ?
        )
      `,
      ).bind(
        crypto.randomUUID(),
        order.paymentId,
        ownerTelegramUserId,
        reason,
        metadata,
        now,
        order.paymentId,
        now,
      ),

      c.env.DB.prepare(
        `
        UPDATE order_receipt_tokens
        SET revoked_at = ?
        WHERE order_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      ).bind(now, order.orderId),

      c.env.DB.prepare(
        `
        DELETE FROM telegram_bot_pending_receipts
        WHERE order_id = ?
      `,
      ).bind(order.orderId),
    ]);

    const finalState = await c.env.DB.prepare(
      `
      SELECT
        o.status AS orderStatus,
        p.status AS paymentStatus
      FROM orders o
      INNER JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
      LIMIT 1
    `,
    )
      .bind(order.orderId)
      .first<{
        orderStatus: string;
        paymentStatus: string;
      }>();

    if (
      finalState?.orderStatus !== "cancelled" ||
      finalState.paymentStatus !== "rejected"
    ) {
      return c.json(
        { success: false, message: "Order rejection could not be completed" },
        409,
      );
    }

    return c.json({
      success: true,
      data: {
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        customerTelegramUserId: order.customerTelegramUserId,
        reason,
        orderStatus: "cancelled",
        paymentStatus: "rejected",
      },
    });
  } catch (error) {
    console.error("Telegram order rejection failed:", error);

    return c.json({ success: false, message: "Internal server error" }, 500);
  }
});

// ==========================================
// TELEGRAM ORDER PAYMENT APPROVAL
// ==========================================

app.post("/internal/telegram-bot/orders/:orderId/approve", async (c) => {
  try {
    const body = await c.req.json<{
      ownerTelegramUserId?: string | number;
    }>();

    const ownerTelegramUserId = String(body.ownerTelegramUserId ?? "").trim();

    const orderId = c.req.param("orderId");

    if (
      !/^\d+$/.test(ownerTelegramUserId) ||
      ownerTelegramUserId !== c.env.OWNER_TELEGRAM_ID
    ) {
      return c.json(
        { success: false, message: "Unauthorized approval request" },
        403,
      );
    }

    const now = Date.now();

    const order = await c.env.DB.prepare(
      `
      SELECT
        o.id AS orderId,
        o.order_number AS orderNumber,
        o.telegram_user_id AS customerTelegramUserId,
        o.status AS orderStatus,
        o.total_amount AS totalAmount,
        p.id AS paymentId,
        p.status AS paymentStatus
      FROM orders o
      INNER JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
      LIMIT 1
      `,
    )
      .bind(orderId)
      .first<{
        orderId: string;
        orderNumber: string;
        customerTelegramUserId: string;
        orderStatus: string;
        totalAmount: number;
        paymentId: string;
        paymentStatus: string;
      }>();

    if (!order) {
      return c.json({ success: false, message: "Order not found" }, 404);
    }

    if (
      order.orderStatus !== "pending_payment" ||
      order.paymentStatus !== "submitted"
    ) {
      return c.json(
        { success: false, message: "Order is not awaiting receipt approval" },
        409,
      );
    }

    const metadata = JSON.stringify({
      ownerTelegramUserId,
      orderNumber: order.orderNumber,
    });

    await c.env.DB.batch([
      c.env.DB.prepare(
        `
        UPDATE payments
        SET
          status = 'confirmed',
          reviewed_by = ?,
          reviewed_at = ?,
          paid_at = ?,
          updated_at = ?
        WHERE id = ?
          AND status = 'submitted'
          AND EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = payments.order_id
              AND orders.status = 'pending_payment'
          )
        `,
      ).bind(ownerTelegramUserId, now, now, now, order.paymentId),

      c.env.DB.prepare(
        `
        UPDATE orders
        SET
          status = 'paid',
          paid_amount = total_amount,
          paid_at = ?,
          updated_at = ?
        WHERE id = ?
          AND status = 'pending_payment'
          AND EXISTS (
            SELECT 1 FROM payments
            WHERE payments.order_id = orders.id
              AND payments.status = 'confirmed'
              AND payments.reviewed_by = ?
              AND payments.reviewed_at = ?
          )
        `,
      ).bind(now, now, order.orderId, ownerTelegramUserId, now),

      c.env.DB.prepare(
        `
        INSERT INTO order_status_history (
          id,
          order_id,
          previous_status,
          new_status,
          changed_by,
          description,
          metadata,
          created_at
        )
        SELECT
          ?, ?, 'pending_payment', 'paid', ?, ?, ?, ?
        WHERE EXISTS (
          SELECT 1 FROM orders
          WHERE id = ?
            AND status = 'paid'
            AND paid_at = ?
        )
        `,
      ).bind(
        crypto.randomUUID(),
        order.orderId,
        ownerTelegramUserId,
        "Payment receipt approved",
        metadata,
        now,
        order.orderId,
        now,
      ),

      c.env.DB.prepare(
        `
        INSERT INTO payment_events (
          id,
          payment_id,
          event_type,
          previous_status,
          new_status,
          actor_telegram_user_id,
          description,
          metadata,
          created_at
        )
        SELECT
          ?, ?, 'receipt_confirmed', 'submitted', 'confirmed',
          ?, ?, ?, ?
        WHERE EXISTS (
          SELECT 1 FROM payments
          WHERE id = ?
            AND status = 'confirmed'
            AND reviewed_by = ?
            AND reviewed_at = ?
        )
        `,
      ).bind(
        crypto.randomUUID(),
        order.paymentId,
        ownerTelegramUserId,
        "Payment receipt approved",
        metadata,
        now,
        order.paymentId,
        ownerTelegramUserId,
        now,
      ),

      c.env.DB.prepare(
        `
        UPDATE order_receipt_tokens
        SET revoked_at = ?
        WHERE order_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
        `,
      ).bind(now, order.orderId),

      c.env.DB.prepare(
        `
        DELETE FROM telegram_bot_pending_receipts
        WHERE order_id = ?
        `,
      ).bind(order.orderId),
    ]);

    const finalState = await c.env.DB.prepare(
      `
      SELECT
        o.status AS orderStatus,
        p.status AS paymentStatus
      FROM orders o
      INNER JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
      LIMIT 1
      `,
    )
      .bind(order.orderId)
      .first<{
        orderStatus: string;
        paymentStatus: string;
      }>();

    if (
      finalState?.orderStatus !== "paid" ||
      finalState.paymentStatus !== "confirmed"
    ) {
      return c.json(
        {
          success: false,
          message: "Order approval could not be completed",
        },
        409,
      );
    }

    return c.json({
      success: true,
      data: {
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        customerTelegramUserId: order.customerTelegramUserId,
        orderStatus: "paid",
        paymentStatus: "confirmed",
      },
    });
  } catch (error) {
    console.error("Telegram order approval failed:", error);

    return c.json({ success: false, message: "Internal server error" }, 500);
  }
});

// ==========================================
// TELEGRAM ORDER STATUS TRANSITION
// ==========================================

app.post("/internal/telegram-bot/orders/:orderId/status", async (c) => {
  try {
    const body = await c.req.json<{
      ownerTelegramUserId?: string | number;
      status?: string;
    }>();

    const ownerTelegramUserId = String(body.ownerTelegramUserId ?? "").trim();

    const nextStatus = body.status?.trim() ?? "";
    const orderId = c.req.param("orderId");

    // بررسی مالک
    if (
      !/^\d+$/.test(ownerTelegramUserId) ||
      ownerTelegramUserId !== c.env.OWNER_TELEGRAM_ID
    ) {
      return c.json({ success: false, message: "Unauthorized" }, 403);
    }

    // فقط انتقال‌های مجاز
    const transitions: Record<string, string> = {
      preparing: "paid",
      processing: "preparing",
      completed: "processing",
    };

    const previousStatus = transitions[nextStatus];

    if (!previousStatus) {
      return c.json({ success: false, message: "Invalid target status" }, 400);
    }

    const now = Date.now();
    const historyId = crypto.randomUUID();

    const order = await c.env.DB.prepare(
      `
      SELECT
        id,
        order_number AS orderNumber,
        telegram_user_id AS customerTelegramUserId,
        status
      FROM orders
      WHERE id = ?
      LIMIT 1
      `,
    )
      .bind(orderId)
      .first<{
        id: string;
        orderNumber: string;
        customerTelegramUserId: string;
        status: string;
      }>();

    if (!order) {
      return c.json({ success: false, message: "Order not found" }, 404);
    }

    if (order.status !== previousStatus) {
      return c.json(
        {
          success: false,
          message: "Invalid order status transition",
          currentStatus: order.status,
          requiredPreviousStatus: previousStatus,
        },
        409,
      );
    }

    const metadata = JSON.stringify({
      ownerTelegramUserId,
      previousStatus,
      nextStatus,
    });

    const notificationId = crypto.randomUUID();
    const outboxId = crypto.randomUUID();

    const notificationTitle = "به‌روزرسانی سفارش";

    const notificationBody =
      nextStatus === "preparing"
        ? "سفارش شما وارد مرحله آماده‌سازی شده است."
        : nextStatus === "processing"
          ? "مراحل اجرای سفارش آغاز شده و سفارش شما در حال انجام است."
          : "سفارش شما با موفقیت تکمیل شده است. از اعتماد شما به ORIGINAL NET سپاسگزاریم.";

    const notificationPayload = JSON.stringify({
      orderId,
      orderNumber: order.orderNumber,
      previousStatus,
      orderStatus: nextStatus,
    });

    const statusMessages: Record<string, string> = {
      preparing: [
        "🛠️ <b>سفارش شما وارد مرحله آماده‌سازی شد</b>",
        "",
        "پرداخت شما تأیید شده است و تیم ORIGINAL NET آماده‌سازی سفارش را آغاز کرده است.",
        "",
        "━━━━━━━━━━━━━━━━━━",
        "📋 <b>اطلاعات سفارش</b>",
        `🔖 شماره سفارش: <code>${order.orderNumber}</code>`,
        "📦 وضعیت: 🛠️ در حال آماده‌سازی",
        "━━━━━━━━━━━━━━━━━━",
        "",
        "از اعتماد شما سپاسگزاریم. با دقت و توجه، سفارش شما را تا مرحله بعدی پیش می‌بریم.",
        "",
        "<i>ORIGINAL NET • همراه شما تا تکمیل سفارش</i>",
      ].join("\n"),

      processing: [
        "⚙️ <b>اجرای سفارش شما آغاز شد</b>",
        "",
        "سفارش شما وارد مرحله انجام شده است و تیم ما در حال پیگیری و تکمیل آن است.",
        "",
        "━━━━━━━━━━━━━━━━━━",
        "📋 <b>اطلاعات سفارش</b>",
        `🔖 شماره سفارش: <code>${order.orderNumber}</code>`,
        "📦 وضعیت: ⚙️ در حال انجام",
        "━━━━━━━━━━━━━━━━━━",
        "",
        "از شکیبایی و اعتماد شما سپاسگزاریم. پس از تکمیل سفارش، دوباره به شما اطلاع می‌دهیم.",
        "",
        "<i>ORIGINAL NET • همراه شما تا تکمیل سفارش</i>",
      ].join("\n"),

      completed: [
        "🎉 <b>سفارش شما با موفقیت تکمیل شد!</b>",
        "",
        "تمام مراحل سفارش با موفقیت به پایان رسید و سفارش شما تکمیل شده است.",
        "",
        "━━━━━━━━━━━━━━━━━━",
        "📋 <b>اطلاعات سفارش</b>",
        `🔖 شماره سفارش: <code>${order.orderNumber}</code>`,
        "📦 وضعیت: ✅ تکمیل‌شده",
        "━━━━━━━━━━━━━━━━━━",
        "",
        "💎 از اینکه ORIGINAL NET را برای خرید خود انتخاب کردید، صمیمانه سپاسگزاریم.",
        "اعتماد شما ارزشمندترین سرمایه ماست.",
        "",
        "امیدواریم تجربه خوبی داشته باشید و دوباره میزبان شما باشیم.",
        "",
        "<i>ORIGINAL NET • قدرت نیازی به فریاد زدن ندارد.</i>",
      ].join("\n"),
    };

    const telegramPayload = JSON.stringify({
      text: statusMessages[nextStatus],
      parse_mode: "HTML",
      disable_web_page_preview: true,
    });

    const dedupeKey = `order-status:${orderId}:${nextStatus}`;

    // تغییر وضعیت، ثبت تاریخچه و ایجاد اعلان به‌صورت اتمیک
    await c.env.DB.batch([
      c.env.DB.prepare(
        `
        UPDATE orders
        SET
          status = ?,
          completed_at = CASE
            WHEN ? = 'completed' THEN ?
            ELSE completed_at
          END,
          updated_at = ?
        WHERE id = ?
          AND status = ?
        `,
      ).bind(nextStatus, nextStatus, now, now, orderId, previousStatus),

      c.env.DB.prepare(
        `
        INSERT INTO order_status_history (
          id,
          order_id,
          previous_status,
          new_status,
          changed_by,
          description,
          metadata,
          created_at
        )
        SELECT
          ?, ?, ?, ?, ?, ?, ?, ?
        WHERE changes() = 1
          AND EXISTS (
            SELECT 1
            FROM orders
            WHERE id = ?
              AND status = ?
              AND updated_at = ?
          )
        `,
      ).bind(
        historyId,
        orderId,
        previousStatus,
        nextStatus,
        ownerTelegramUserId,
        `Order status changed from ${previousStatus} to ${nextStatus}`,
        metadata,
        now,
        orderId,
        nextStatus,
        now,
      ),

      // ثبت اعلان برای نمایش در Mini App
      c.env.DB.prepare(
        `
        INSERT INTO user_notifications (
          id,
          recipient_telegram_user_id,
          order_id,
          notification_type,
          title,
          body,
          payload,
          created_at
        )
        SELECT
          ?, o.telegram_user_id, o.id, ?, ?, ?, ?, ?
        FROM orders o
        INNER JOIN order_status_history h
          ON h.order_id = o.id
        WHERE o.id = ?
          AND o.status = ?
          AND h.id = ?
          AND h.changed_by = ?
        `,
      ).bind(
        notificationId,
        "order_status_changed",
        notificationTitle,
        notificationBody,
        notificationPayload,
        now,
        orderId,
        nextStatus,
        historyId,
        ownerTelegramUserId,
      ),

      // ثبت اعلان در صف ارسال تلگرام
      c.env.DB.prepare(
        `
        INSERT INTO notification_outbox (
          id,
          user_notification_id,
          recipient_telegram_user_id,
          channel,
          dedupe_key,
          payload,
          status,
          attempt_count,
          max_attempts,
          next_attempt_at,
          created_at,
          updated_at
        )
        SELECT
          ?, n.id, n.recipient_telegram_user_id,
          'telegram', ?, ?, 'pending', 0, 5, ?, ?, ?
        FROM user_notifications n
        WHERE n.id = ?
        `,
      ).bind(
        outboxId,
        dedupeKey,
        telegramPayload,
        now,
        now,
        now,
        notificationId,
      ),
    ]);

    // بررسی موفقیت ثبت تغییر و تاریخچه
    const result = await c.env.DB.prepare(
      `
      SELECT
        o.id AS orderId,
        o.order_number AS orderNumber,
        o.telegram_user_id AS customerTelegramUserId,
        o.status AS orderStatus,
        h.id AS historyId
      FROM orders o
      INNER JOIN order_status_history h
        ON h.order_id = o.id
      WHERE o.id = ?
        AND o.status = ?
        AND h.id = ?
      LIMIT 1
      `,
    )
      .bind(orderId, nextStatus, historyId)
      .first<{
        orderId: string;
        orderNumber: string;
        customerTelegramUserId: string;
        orderStatus: string;
        historyId: string;
      }>();

    if (!result) {
      return c.json(
        {
          success: false,
          message: "Order status transition failed",
        },
        409,
      );
    }

    return c.json({
      success: true,
      data: {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        customerTelegramUserId: result.customerTelegramUserId,
        previousStatus,
        orderStatus: result.orderStatus,
        changedBy: ownerTelegramUserId,
      },
    });
  } catch (error) {
    console.error("Telegram order status transition failed:", error);

    return c.json({ success: false, message: "Internal server error" }, 500);
  }
});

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
      500,
    );
  }
});

// دریافت اطلاعات گیفت‌های معمولی از دیتابیس
app.get("/api/gifts/regular", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      `
      SELECT
        gm.id,
        gm.telegram_gift_id AS telegramGiftId,
        gm.title,
        gm.emoji,
        gm.display_order AS displayOrder,

        s.purchase_stars AS purchaseStars,
        s.convert_stars AS convertStars,

        p.profit_stars AS profitStars,
        (s.purchase_stars + p.profit_stars) AS sellPriceStars,

        s.is_limited AS isLimited,
        s.is_sold_out AS isSoldOut,
        s.is_premium_only AS isPremiumOnly,
        s.availability,
        s.per_user_availability AS perUserAvailability,
        s.sold_out_info AS soldOutInfo,
        s.upgrade_stars AS upgradeStars,
        s.upgrade_variants AS upgradeVariants,
        s.locked_until AS lockedUntil,
        s.resale_floor_price AS resaleFloorPrice,
        s.has_peer_color AS hasPeerColor,
        s.last_seen_at AS lastSeenAt

      FROM gift_models gm

      INNER JOIN gift_current_state s
        ON s.gift_model_id = gm.id

      LEFT JOIN ordinary_gift_pricing p
        ON p.gift_model_id = gm.id
        AND p.is_active = 1

      WHERE gm.is_active = 1

      ORDER BY gm.display_order ASC
    `,
    ).all();

    const gifts = result.results ?? [];

    if (gifts.length !== 11) {
      return c.json(
        {
          success: false,
          message: "Regular gifts data is incomplete",
        },
        503,
      );
    }

    // جلوگیری از ارسال قیمت ناقص یا سود ثبت‌نشده
    const hasInvalidPricing = gifts.some((gift: any) => {
      const purchase = Number(gift.purchaseStars);
      const profit = Number(gift.profitStars);
      const sell = Number(gift.sellPriceStars);

      return (
        !Number.isSafeInteger(purchase) ||
        !Number.isSafeInteger(profit) ||
        !Number.isSafeInteger(sell) ||
        purchase < 0 ||
        profit < 0 ||
        sell !== purchase + profit
      );
    });

    if (hasInvalidPricing) {
      console.error("Regular gifts pricing data is incomplete");

      return c.json(
        {
          success: false,
          message: "Regular gifts pricing data is incomplete",
        },
        503,
      );
    }

    return c.json({
      success: true,
      total: gifts.length,
      gifts,
    });
  } catch (error) {
    console.error("Regular gifts API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load regular gifts",
      },
      503,
    );
  }
});

const REGULAR_GIFT_IDENTITIES = [
  {
    id: "gift_heart",
    telegramGiftId: "5170145012310081615",
    slug: "heart",
    title: "هدیه قلبی",
    emoji: "💝",
    order: 1,
  },
  {
    id: "gift_teddy",
    telegramGiftId: "5170233102089322756",
    slug: "teddy",
    title: "تدی",
    emoji: "🧸",
    order: 2,
  },
  {
    id: "gift_box",
    telegramGiftId: "5170250947678437525",
    slug: "gift-box",
    title: "جعبه هدیه",
    emoji: "🎁",
    order: 3,
  },
  {
    id: "gift_rose",
    telegramGiftId: "5168103777563050263",
    slug: "rose",
    title: "گل رز",
    emoji: "🌹",
    order: 4,
  },
  {
    id: "gift_birthday_cake",
    telegramGiftId: "5170144170496491616",
    slug: "birthday-cake",
    title: "کیک تولد",
    emoji: "🎂",
    order: 5,
  },
  {
    id: "gift_bouquet",
    telegramGiftId: "5170314324215857265",
    slug: "bouquet",
    title: "دسته گل",
    emoji: "💐",
    order: 6,
  },
  {
    id: "gift_rocket",
    telegramGiftId: "5170564780938756245",
    slug: "rocket",
    title: "موشک",
    emoji: "🚀",
    order: 7,
  },
  {
    id: "gift_champagne",
    telegramGiftId: "5168043875654172773",
    slug: "champagne",
    title: "بطری شامپاین",
    emoji: "🍾",
    order: 8,
  },
  {
    id: "gift_trophy",
    telegramGiftId: "5170690322832818290",
    slug: "trophy",
    title: "جام قهرمانی",
    emoji: "🏆",
    order: 9,
  },
  {
    id: "gift_ring",
    telegramGiftId: "5170521118301225164",
    slug: "ring",
    title: "انگشتر",
    emoji: "💍",
    order: 10,
  },
  {
    id: "gift_diamond",
    telegramGiftId: "6028601630662853006",
    slug: "diamond",
    title: "الماس",
    emoji: "💎",
    order: 11,
  },
] as const;

type GiftSnapshot = {
  projectGiftId: string;
  title: string;
  telegramGiftId: string;
  purchaseStars: string;
  convertStars: string;
  isLimited: boolean | null;
  isSoldOut: boolean | null;
  isPremiumOnly: boolean | null;
  availability: unknown;
  perUserAvailability: unknown;
  soldOutInfo: unknown;
  upgradeStars: string | null;
  upgradeVariants: unknown;
  lockedUntil: unknown;
  resaleFloorPrice: string | null;
  hasPeerColor: boolean | null;
  sticker: unknown;
  background: unknown;
};

function giftJson(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return JSON.stringify(value);
}

function giftInteger(value: unknown, field: string): number | null {
  if (value === null || value === undefined) return null;

  const number = Number(value);

  if (!Number.isSafeInteger(number) || number < 0) {
    throw new Error(`Invalid ${field}`);
  }

  return number;
}

function giftBoolean(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "boolean") {
    throw new Error("Invalid boolean gift field");
  }
  return value ? 1 : 0;
}

function giftObject(value: unknown): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, any>)
    : {};
}

function giftChangeType(fields: string[]): string {
  const groups = new Set<string>();

  for (const field of fields) {
    if (
      [
        "purchaseStars",
        "convertStars",
        "upgradeStars",
        "resaleFloorPrice",
      ].includes(field)
    ) {
      groups.add("price");
    } else if (
      [
        "isLimited",
        "isSoldOut",
        "isPremiumOnly",
        "availability",
        "perUserAvailability",
        "soldOutInfo",
        "lockedUntil",
      ].includes(field)
    ) {
      groups.add("availability");
    } else if (["sticker", "background", "hasPeerColor"].includes(field)) {
      groups.add("appearance");
    } else {
      groups.add("metadata");
    }
  }

  return groups.size > 1 ? "combined" : ([...groups][0] ?? "metadata");
}

app.post("/internal/telegram/gifts/sync", async (c) => {
  const secret = c.env.GIFT_SYNC_SECRET;
  const authorization = c.req.header("Authorization");

  if (!secret || !authorization || authorization !== `Bearer ${secret}`) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }

  try {
    const body = await c.req.json<{
      source?: string;
      accountId?: string;
      fetchedAt?: string;
      totalFetched?: number;
      gifts?: GiftSnapshot[];
    }>();

    if (
      body.source !== "Telegram MTProto" ||
      body.accountId !== "5149996157" ||
      body.totalFetched !== 11 ||
      !Array.isArray(body.gifts) ||
      body.gifts.length !== 11
    ) {
      return c.json({ success: false, message: "Invalid snapshot" }, 400);
    }

    const incoming = new Map<string, GiftSnapshot>();

    for (const gift of body.gifts) {
      if (
        !gift ||
        typeof gift.projectGiftId !== "string" ||
        typeof gift.telegramGiftId !== "string" ||
        incoming.has(gift.projectGiftId)
      ) {
        return c.json(
          { success: false, message: "Invalid gift identity" },
          400,
        );
      }

      const identity = REGULAR_GIFT_IDENTITIES.find(
        (item) => item.id === gift.projectGiftId,
      );

      if (!identity || identity.telegramGiftId !== gift.telegramGiftId) {
        return c.json(
          { success: false, message: "Gift identity mismatch" },
          400,
        );
      }

      if (
        giftInteger(gift.purchaseStars, "purchaseStars") === null ||
        giftInteger(gift.convertStars, "convertStars") === null
      ) {
        return c.json({ success: false, message: "Missing gift prices" }, 400);
      }

      incoming.set(gift.projectGiftId, gift);
    }

    if (REGULAR_GIFT_IDENTITIES.some((item) => !incoming.has(item.id))) {
      return c.json(
        { success: false, message: "Incomplete gift snapshot" },
        400,
      );
    }

    const db = c.env.DB;
    const now = Date.now();
    const syncId = crypto.randomUUID();

    const existingModels = await db
      .prepare(
        `
      SELECT id, telegram_gift_id
      FROM gift_models
    `,
      )
      .all<{ id: string; telegram_gift_id: string }>();

    const modelMap = new Map(
      (existingModels.results ?? []).map((row) => [
        row.id,
        row.telegram_gift_id,
      ]),
    );

    for (const item of REGULAR_GIFT_IDENTITIES) {
      const existingId = modelMap.get(item.id);

      if (existingId && existingId !== item.telegramGiftId) {
        throw new Error(`Existing Telegram ID mismatch: ${item.id}`);
      }
    }

    const existingStates = await db
      .prepare(
        `
      SELECT
        s.gift_model_id,
        s.current_version_id,
        s.raw_data,
        v.version_number
      FROM gift_current_state s
      LEFT JOIN gift_versions v
        ON v.id = s.current_version_id
    `,
      )
      .all<{
        gift_model_id: string;
        current_version_id: string | null;
        raw_data: string | null;
        version_number: number | null;
      }>();

    const stateMap = new Map(
      (existingStates.results ?? []).map((row) => [row.gift_model_id, row]),
    );

    const statements: D1PreparedStatement[] = [];

    let created = 0;
    let updated = 0;
    let unchanged = 0;

    for (const identity of REGULAR_GIFT_IDENTITIES) {
      const gift = incoming.get(identity.id)!;
      const previous = stateMap.get(identity.id);

      const purchaseStars = giftInteger(gift.purchaseStars, "purchaseStars")!;
      const convertStars = giftInteger(gift.convertStars, "convertStars")!;
      const upgradeStars = giftInteger(gift.upgradeStars, "upgradeStars");
      const resaleFloorPrice = giftInteger(
        gift.resaleFloorPrice,
        "resaleFloorPrice",
      );

      const sticker = giftObject(gift.sticker);
      const stickerDocument = giftObject(sticker.document);
      const stickerAttributes = Array.isArray(sticker.attributes)
        ? sticker.attributes
        : [];

      const stickerEmoji =
        stickerAttributes.find(
          (item: any) => item && typeof item.alt === "string",
        )?.alt ?? null;

      const stickerWidth = giftInteger(sticker.width, "sticker.width");
      const stickerHeight = giftInteger(sticker.height, "sticker.height");

      const stickerMimeType =
        typeof sticker.mimeType === "string" ? sticker.mimeType : null;

      const stickerFileName =
        typeof stickerDocument.fileName === "string"
          ? stickerDocument.fileName
          : null;

      const stickerSourceType =
        typeof sticker.type === "string" ? sticker.type : null;

      const stickerIsValid =
        stickerWidth !== null &&
        stickerHeight !== null &&
        stickerWidth > 0 &&
        stickerHeight > 0;

      const rawSnapshot = JSON.stringify(gift);

      let changedFields: string[] = [];
      let versionId = previous?.current_version_id ?? null;
      let versionNumber = previous?.version_number ?? 0;

      if (previous?.raw_data) {
        let oldGift: Record<string, unknown>;

        try {
          oldGift = JSON.parse(previous.raw_data);
        } catch {
          throw new Error(`Invalid previous snapshot: ${identity.id}`);
        }

        const comparableFields = [
          "purchaseStars",
          "convertStars",
          "isLimited",
          "isSoldOut",
          "isPremiumOnly",
          "availability",
          "perUserAvailability",
          "soldOutInfo",
          "upgradeStars",
          "upgradeVariants",
          "lockedUntil",
          "resaleFloorPrice",
          "hasPeerColor",
          "sticker",
          "background",
        ];

        changedFields = comparableFields.filter(
          (field) =>
            JSON.stringify(oldGift[field]) !==
            JSON.stringify((gift as any)[field]),
        );
      } else {
        changedFields = Object.keys(gift);
      }

      if (!previous) created++;
      else if (changedFields.length > 0) updated++;
      else unchanged++;

      statements.push(
        db
          .prepare(
            `
        INSERT INTO gift_models (
          id, telegram_gift_id, slug, title, emoji,
          display_order, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
          )
          .bind(
            identity.id,
            identity.telegramGiftId,
            identity.slug,
            identity.title,
            identity.emoji,
            identity.order,
            now,
            now,
          ),
      );

      if (!previous || changedFields.length > 0) {
        versionId = crypto.randomUUID();
        versionNumber++;

        const changeType = previous ? giftChangeType(changedFields) : "initial";

        statements.push(
          db
            .prepare(
              `
          INSERT INTO gift_versions (
            id, gift_model_id, version_number, previous_version_id,
            change_type, changed_fields, title, purchase_stars,
            convert_stars, is_limited, is_sold_out, is_premium_only,
            sticker_source_type, sticker_mime_type, sticker_emoji,
            sticker_width, sticker_height, snapshot, source_payload,
            detected_at, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
            )
            .bind(
              versionId,
              identity.id,
              versionNumber,
              previous?.current_version_id ?? null,
              changeType,
              JSON.stringify(changedFields),
              identity.title,
              purchaseStars,
              convertStars,
              giftBoolean(gift.isLimited),
              giftBoolean(gift.isSoldOut),
              giftBoolean(gift.isPremiumOnly),
              stickerSourceType,
              stickerMimeType,
              stickerEmoji,
              stickerWidth,
              stickerHeight,
              rawSnapshot,
              rawSnapshot,
              now,
              now,
            ),
        );
      }

      const lockedUntil =
        gift.lockedUntil == null
          ? null
          : typeof gift.lockedUntil === "number"
            ? gift.lockedUntil < 1e12
              ? gift.lockedUntil * 1000
              : gift.lockedUntil
            : Date.parse(String(gift.lockedUntil));

      if (lockedUntil !== null && !Number.isFinite(lockedUntil)) {
        throw new Error(`Invalid lockedUntil: ${identity.id}`);
      }

      statements.push(
        db
          .prepare(
            `
        INSERT INTO gift_current_state (
          gift_model_id, current_version_id, purchase_stars,
          convert_stars, is_limited, is_sold_out, is_premium_only,
          availability, per_user_availability, sold_out_info,
          upgrade_stars, upgrade_variants, locked_until,
          resale_floor_price, has_peer_color, sticker_source_type,
          sticker_mime_type, sticker_emoji, sticker_width,
          sticker_height, sticker_file_name, sticker_is_valid,
          raw_data, first_seen_at, last_seen_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(gift_model_id) DO UPDATE SET
          current_version_id = excluded.current_version_id,
          purchase_stars = excluded.purchase_stars,
          convert_stars = excluded.convert_stars,
          is_limited = excluded.is_limited,
          is_sold_out = excluded.is_sold_out,
          is_premium_only = excluded.is_premium_only,
          availability = excluded.availability,
          per_user_availability = excluded.per_user_availability,
          sold_out_info = excluded.sold_out_info,
          upgrade_stars = excluded.upgrade_stars,
          upgrade_variants = excluded.upgrade_variants,
          locked_until = excluded.locked_until,
          resale_floor_price = excluded.resale_floor_price,
          has_peer_color = excluded.has_peer_color,
          sticker_source_type = excluded.sticker_source_type,
          sticker_mime_type = excluded.sticker_mime_type,
          sticker_emoji = excluded.sticker_emoji,
          sticker_width = excluded.sticker_width,
          sticker_height = excluded.sticker_height,
          sticker_file_name = excluded.sticker_file_name,
          sticker_is_valid = excluded.sticker_is_valid,
          raw_data = excluded.raw_data,
          last_seen_at = excluded.last_seen_at,
          updated_at = excluded.updated_at
      `,
          )
          .bind(
            identity.id,
            versionId,
            purchaseStars,
            convertStars,
            giftBoolean(gift.isLimited),
            giftBoolean(gift.isSoldOut),
            giftBoolean(gift.isPremiumOnly),
            giftJson(gift.availability),
            giftJson(gift.perUserAvailability),
            giftJson(gift.soldOutInfo),
            upgradeStars,
            giftJson(gift.upgradeVariants),
            lockedUntil,
            resaleFloorPrice,
            giftBoolean(gift.hasPeerColor),
            stickerSourceType,
            stickerMimeType,
            stickerEmoji,
            stickerWidth,
            stickerHeight,
            stickerFileName,
            stickerIsValid ? 1 : 0,
            rawSnapshot,
            now,
            now,
            now,
          ),
      );
    }

    statements.push(
      db
        .prepare(
          `
      INSERT INTO gift_sync_logs (
        id, status, total_fetched, total_created,
        total_updated, total_unchanged, total_failed,
        metadata, started_at, finished_at
      ) VALUES (?, 'success', 11, ?, ?, ?, 0, ?, ?, ?)
    `,
        )
        .bind(
          syncId,
          created,
          updated,
          unchanged,
          JSON.stringify({
            source: body.source,
            accountId: body.accountId,
            fetchedAt: body.fetchedAt ?? null,
          }),
          now,
          now,
        ),
    );

    await db.batch(statements);

    return c.json({
      success: true,
      syncId,
      totalFetched: 11,
      created,
      updated,
      unchanged,
    });
  } catch (error) {
    console.error("Regular gift sync error:", error);

    return c.json(
      {
        success: false,
        message: "Gift sync failed",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      500,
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
          eq(schema.premiumPricing.currencyCode, "USDT"),
        ),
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
        sellPrice: (item.purchasePrice + item.profitAmount) / 10000,
      })),
    });
  } catch (error) {
    console.error("Premium pricing API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load premium prices",
      },
      500,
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
              eq(schema.exchangeRates.quoteCurrencyCode, "TMN"),
            ),
            and(
              eq(schema.exchangeRates.baseCurrencyCode, "GRAM"),
              eq(schema.exchangeRates.quoteCurrencyCode, "USDT"),
            ),
          ),
          or(
            isNull(schema.exchangeRates.expiresAt),
            gt(schema.exchangeRates.expiresAt, now),
          ),
        ),
      )
      .all();

    const getRate = (base: string, quote: string, side: "buy" | "sell") => {
      const item = selectedRates.find(
        (rate) =>
          rate.baseCurrencyCode === base &&
          rate.quoteCurrencyCode === quote &&
          rate.rateSide === side,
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
      rates.usdtTmn.sell !== null && rates.gramUsdt.sell !== null;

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
      500,
    );
  }
});

// قیمت مرجع هر ستاره برای تبدیل قیمت محصولات
app.get("/api/pricing/stars", async (c) => {
  try {
    const db = createDb(c.env.DB);
    const reference = await getStarsReference(db);

    const rates = await db
      .select({
        baseCurrencyCode: schema.exchangeRates.baseCurrencyCode,
        quoteCurrencyCode: schema.exchangeRates.quoteCurrencyCode,
        rateSide: schema.exchangeRates.rateSide,
        fetchedAt: schema.exchangeRates.fetchedAt,
        expiresAt: schema.exchangeRates.expiresAt,
      })
      .from(schema.exchangeRates)
      .where(
        and(
          eq(schema.exchangeRates.isSelected, true),
          eq(schema.exchangeRates.rateSide, "sell"),
          or(
            and(
              eq(schema.exchangeRates.baseCurrencyCode, "USDT"),
              eq(schema.exchangeRates.quoteCurrencyCode, "TMN"),
            ),
            and(
              eq(schema.exchangeRates.baseCurrencyCode, "GRAM"),
              eq(schema.exchangeRates.quoteCurrencyCode, "USDT"),
            ),
          ),
          or(
            isNull(schema.exchangeRates.expiresAt),
            gt(schema.exchangeRates.expiresAt, new Date()),
          ),
        ),
      )
      .all();

    const usdtTmn = rates.find(
      (rate) =>
        rate.baseCurrencyCode === "USDT" && rate.quoteCurrencyCode === "TMN",
    );

    const gramUsdt = rates.find(
      (rate) =>
        rate.baseCurrencyCode === "GRAM" && rate.quoteCurrencyCode === "USDT",
    );

    return c.json({
      success: true,
      reference,
      ratesUpdatedAt: {
        usdtTmn: usdtTmn?.fetchedAt ?? null,
        gramUsdt: gramUsdt?.fetchedAt ?? null,
      },
    });
  } catch (error) {
    console.error("Stars reference API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not calculate Stars reference price",
      },
      503,
    );
  }
});

// محاسبه قیمت سفارش واقعی Stars
app.get("/api/pricing/stars/order", async (c) => {
  const quantityParam = c.req.query("quantity");
  const quantity = Number(quantityParam);

  if (!quantityParam || !Number.isSafeInteger(quantity) || quantity <= 0) {
    return c.json(
      {
        success: false,
        message: "Quantity must be a positive integer",
      },
      400,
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
      503,
    );
  }
});

// تبدیل قیمت تومانی محصول به تعداد Stars
app.get("/api/pricing/stars/convert", async (c) => {
  const amountParam = c.req.query("amount");
  const amount = Number(amountParam);

  if (!amountParam || !Number.isFinite(amount) || amount <= 0) {
    return c.json(
      {
        success: false,
        message: "Amount must be a positive number",
      },
      400,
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
      503,
    );
  }
});

// تبدیل قیمت USDT محصول به تعداد Stars
app.get("/api/pricing/stars/convert-usdt", async (c) => {
  const amountParam = c.req.query("amount");
  const amount = Number(amountParam);

  if (!amountParam || !Number.isFinite(amount) || amount <= 0) {
    return c.json(
      {
        success: false,
        message: "Amount must be a positive number",
      },
      400,
    );
  }

  try {
    const db = createDb(c.env.DB);

    const conversion = await getProductPriceInStarsUsdt(db, amount);

    return c.json({
      success: true,
      conversion,
    });
  } catch (error) {
    console.error("USDT to Stars conversion API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not convert USDT price to Stars",
      },
      503,
    );
  }
});

// Telegram Mini App Authentication
app.post("/api/telegram/auth", async (c) => {
  let body: { initData?: unknown };

  try {
    body = await c.req.json<{ initData?: unknown }>();
  } catch {
    return c.json({ success: false, message: "Invalid request body" }, 400);
  }

  if (typeof body.initData !== "string" || body.initData.length === 0) {
    return c.json(
      { success: false, message: "Telegram init data is required" },
      400,
    );
  }

  if (!c.env.TELEGRAM_BOT_TOKEN) {
    return c.json(
      {
        success: false,
        message: "Authentication service is not configured",
      },
      500,
    );
  }

  const result = await safeValidate(body.initData, c.env.TELEGRAM_BOT_TOKEN, {
    expiresIn: 3600,
  });

  if (!result.ok) {
    return c.json(
      {
        success: false,
        message: "Telegram authentication failed",
      },
      401,
    );
  }

  const telegramUser = result.data.user;

  if (!telegramUser) {
    return c.json(
      {
        success: false,
        message: "Telegram user information is missing",
      },
      401,
    );
  }

  try {
    const db = createDb(c.env.DB);
    const now = new Date();
    const telegramUserId = String(telegramUser.id);
    const profileHeaderImage = `${Math.floor(Math.random() * 18) + 1}.webp`;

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
        addedToAttachmentMenu: telegramUser.added_to_attachment_menu ?? false,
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
          addedToAttachmentMenu: telegramUser.added_to_attachment_menu ?? false,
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
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000);

    // ساخت شناسه داخلی نشست
    const sessionRowId = crypto.randomUUID();

    // محاسبه مرز زمانی نشست‌های فعال
    const idleExpiration =
      now.getTime() - SESSION_IDLE_TIMEOUT_DAYS * 24 * 60 * 60 * 1000;

    // مرحله اول: باطل کردن نشست‌های قدیمی‌تر
    // فقط چهار نشست فعال و جدیدتر حفظ می‌شوند.
    const revokeOldSessions = c.env.DB.prepare(
      `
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
    `,
    ).bind(now.getTime(), telegramUserId, now.getTime(), idleExpiration);

    // مرحله دوم: ثبت نشست جدید
    const insertNewSession = c.env.DB.prepare(
      `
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
    `,
    ).bind(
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
      now.getTime(),
    );

    // اجرای اتمیک هر دو عملیات در D1
    await c.env.DB.batch([revokeOldSessions, insertNewSession]);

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
        addedToAttachmentMenu: telegramUser.added_to_attachment_menu,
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
      500,
    );
  }
});

type CreateOrderBody = {
  idempotencyKey: string;
  currencyCode: "TMN" | "GRAM";
  customerNote?: string;
  items: {
    productType: "premium" | "telegram_stars" | "ordinary_gift";
    productRefId?: string;
    quantity: number;
    recipientUsername?: string;
  }[];
};

app.use("/api/orders", sessionAuth);
app.use("/api/orders/*", sessionAuth);

app.post("/api/orders", async (c) => {
  const session = c.get("session");

  let body: CreateOrderBody;

  try {
    body = await c.req.json<CreateOrderBody>();
  } catch {
    return c.json({ success: false, message: "Invalid request body" }, 400);
  }

  if (
    typeof body.idempotencyKey !== "string" ||
    body.idempotencyKey.length < 8 ||
    body.idempotencyKey.length > 128
  ) {
    return c.json({ success: false, message: "Invalid idempotency key" }, 400);
  }

  if (!["TMN", "GRAM"].includes(body.currencyCode)) {
    return c.json(
      { success: false, message: "Unsupported payment currency" },
      400,
    );
  }

  if (
    !Array.isArray(body.items) ||
    body.items.length < 1 ||
    body.items.length > 20
  ) {
    return c.json({ success: false, message: "Invalid order items" }, 400);
  }

  if (
    body.customerNote !== undefined &&
    (typeof body.customerNote !== "string" || body.customerNote.length > 1000)
  ) {
    return c.json({ success: false, message: "Invalid customer note" }, 400);
  }

  const db = createDb(c.env.DB);

  try {
    // بررسی درخواست تکراری
    const existingOrder = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.idempotencyKey, body.idempotencyKey))
      .limit(1)
      .get();

    if (existingOrder) {
      if (existingOrder.telegramUserId !== session.telegramUserId) {
        return c.json({ success: false, message: "Idempotency conflict" }, 409);
      }

      const existingItems = await db
        .select()
        .from(schema.orderItems)
        .where(eq(schema.orderItems.orderId, existingOrder.id))
        .all();

      return c.json({
        success: true,
        reused: true,
        order: existingOrder,
        items: existingItems,
      });
    }

    const now = new Date();
    const currencyCode = body.currencyCode;

    // دریافت نرخ‌های معتبر منتخب
    const getRate = async (base: string, quote: string): Promise<number> => {
      const rate = await db
        .select({
          rateValue: schema.exchangeRates.rateValue,
          rateScale: schema.exchangeRates.rateScale,
        })
        .from(schema.exchangeRates)
        .where(
          and(
            eq(schema.exchangeRates.baseCurrencyCode, base),
            eq(schema.exchangeRates.quoteCurrencyCode, quote),
            eq(schema.exchangeRates.rateSide, "sell"),
            eq(schema.exchangeRates.isSelected, true),
            or(
              isNull(schema.exchangeRates.expiresAt),
              gt(schema.exchangeRates.expiresAt, now),
            ),
          ),
        )
        .limit(1)
        .get();

      if (!rate || rate.rateValue <= 0 || rate.rateScale <= 0) {
        throw new Error(`Exchange rate unavailable: ${base}/${quote}`);
      }

      return rate.rateValue / rate.rateScale;
    };

    let usdtTmn: number | null = null;
    let gramUsdt: number | null = null;

    const getPremiumRates = async () => {
      if (usdtTmn === null || gramUsdt === null) {
        [usdtTmn, gramUsdt] = await Promise.all([
          getRate("USDT", "TMN"),
          getRate("GRAM", "USDT"),
        ]);
      }

      return { usdtTmn, gramUsdt };
    };

    const preparedItems: {
      id: string;
      productType: "premium" | "telegram_stars" | "ordinary_gift";
      productRefId: string;
      variantKey: string | null;
      productTitle: string;
      quantity: number;
      currencyCode: "TMN" | "GRAM";
      unitPrice: number;
      totalPrice: number;
      baseCurrencyCode: string;
      basePurchaseAmount: number;
      baseProfitAmount: number;
      productSnapshot: string;
    }[] = [];

    for (const item of body.items) {
      if (
        !["premium", "telegram_stars", "ordinary_gift"].includes(
          item.productType,
        ) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > 10_000_000
      ) {
        return c.json(
          { success: false, message: "Invalid product or quantity" },
          400,
        );
      }

      const username = item.recipientUsername?.trim().replace(/^@/, "");

      if (
        username !== undefined &&
        (username.length < 5 ||
          username.length > 32 ||
          !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(username))
      ) {
        return c.json(
          { success: false, message: "Invalid recipient username" },
          400,
        );
      }

      let productRefId = item.productRefId ?? "";
      let variantKey: string | null = null;
      let productTitle = "";
      let quantity = item.quantity;

      let baseCurrencyCode = "";
      let basePurchaseAmount = 0;
      let baseProfitAmount = 0;
      let totalPrice = 0;

      let snapshot: Record<string, unknown> = {};

      // --------------------------------
      // TELEGRAM PREMIUM
      // --------------------------------
      if (item.productType === "premium") {
        if (!productRefId) {
          return c.json(
            { success: false, message: "Premium plan is required" },
            400,
          );
        }

        if (quantity !== 1) {
          return c.json(
            { success: false, message: "Premium quantity must be 1" },
            400,
          );
        }

        const duration = Number(productRefId);

        const premiumCondition = Number.isSafeInteger(duration)
          ? or(
              eq(schema.premiumPricing.id, productRefId),
              eq(schema.premiumPricing.durationMonths, duration),
            )
          : eq(schema.premiumPricing.id, productRefId);

        const premium = await db
          .select()
          .from(schema.premiumPricing)
          .where(
            and(
              eq(schema.premiumPricing.isActive, true),
              eq(schema.premiumPricing.currencyCode, "USDT"),
              premiumCondition,
            ),
          )
          .limit(1)
          .get();

        if (!premium) {
          return c.json(
            { success: false, message: "Premium plan not found" },
            404,
          );
        }

        if (premium.purchasePrice <= 0 || premium.profitAmount < 0) {
          throw new Error("Invalid Premium pricing");
        }

        const rates = await getPremiumRates();

        const purchaseUsdt = premium.purchasePrice / 10000;
        const profitUsdt = premium.profitAmount / 10000;
        const sellUsdt = purchaseUsdt + profitUsdt;

        const tmnAmount = Math.round(sellUsdt * rates.usdtTmn);
        const gramAmount = Math.round((sellUsdt / rates.gramUsdt) * 10000);

        totalPrice = currencyCode === "TMN" ? tmnAmount : gramAmount;

        productRefId = premium.id;
        variantKey = `${premium.durationMonths}_months`;
        productTitle = `Telegram Premium - ${premium.durationMonths} Months`;

        baseCurrencyCode = "USDT";
        basePurchaseAmount = premium.purchasePrice;
        baseProfitAmount = premium.profitAmount;

        snapshot = {
          durationMonths: premium.durationMonths,
          recipientUsername: username ?? null,
          baseCurrencyCode,
          purchasePrice: purchaseUsdt,
          profitAmount: profitUsdt,
          sellPrice: sellUsdt,
          exchangeRates: rates,
        };
      }

      // --------------------------------
      // TELEGRAM STARS
      // --------------------------------
      if (item.productType === "telegram_stars") {
        const starsPrice = await getStarsOrderPrice(db, quantity);

        const tmnAmount = starsPrice.total.tmn;
        const gramAmount = Math.ceil(starsPrice.total.gram * 10000);

        totalPrice = currencyCode === "TMN" ? tmnAmount : gramAmount;

        productRefId = "telegram_stars";
        variantKey = `${quantity}_stars`;
        productTitle = `Telegram Stars - ${quantity}`;

        baseCurrencyCode = "USDT";
        basePurchaseAmount = Math.round(starsPrice.supplyCost.usdt * 10000);
        baseProfitAmount = Math.round(
          (starsPrice.total.usdt - starsPrice.supplyCost.usdt) * 10000,
        );

        snapshot = {
          quantity,
          recipientUsername: username ?? null,
          tier: starsPrice.tier,
          supplyCost: starsPrice.supplyCost,
          fixedOrderFeeTmn: starsPrice.fixedOrderFeeTmn,
          total: starsPrice.total,
        };
      }

      // --------------------------------
      // REGULAR TELEGRAM GIFT
      // --------------------------------
      if (item.productType === "ordinary_gift") {
        if (!productRefId) {
          return c.json(
            { success: false, message: "Gift ID is required" },
            400,
          );
        }

        const gift = await db
          .select({
            id: schema.giftModels.id,
            title: schema.giftModels.title,
            emoji: schema.giftModels.emoji,
            purchaseStars: schema.giftCurrentState.purchaseStars,
            isSoldOut: schema.giftCurrentState.isSoldOut,
            profitStars: schema.ordinaryGiftPricing.profitStars,
          })
          .from(schema.giftModels)
          .innerJoin(
            schema.giftCurrentState,
            eq(schema.giftCurrentState.giftModelId, schema.giftModels.id),
          )
          .innerJoin(
            schema.ordinaryGiftPricing,
            eq(schema.ordinaryGiftPricing.giftModelId, schema.giftModels.id),
          )
          .where(
            and(
              eq(schema.giftModels.id, productRefId),
              eq(schema.giftModels.isActive, true),
              eq(schema.ordinaryGiftPricing.isActive, true),
              or(
                eq(schema.giftCurrentState.isSoldOut, false),
                isNull(schema.giftCurrentState.isSoldOut),
              ),
            ),
          )
          .limit(1)
          .get();

        if (!gift) {
          return c.json({ success: false, message: "Gift unavailable" }, 404);
        }

        if (
          gift.purchaseStars === null ||
          !Number.isSafeInteger(gift.purchaseStars) ||
          !Number.isSafeInteger(gift.profitStars) ||
          gift.purchaseStars < 0 ||
          gift.profitStars < 0
        ) {
          throw new Error("Invalid gift pricing");
        }

        const reference = await getStarsReference(db);

        const sellStars = gift.purchaseStars + gift.profitStars;

        const unitTmn = Math.ceil(sellStars * reference.perStar.tmn);

        const unitGram = Math.ceil(sellStars * reference.perStar.gram * 10000);

        const unitPrice = currencyCode === "TMN" ? unitTmn : unitGram;

        totalPrice = unitPrice * quantity;

        productTitle = gift.title ?? gift.emoji;
        baseCurrencyCode = "XTR";
        basePurchaseAmount = gift.purchaseStars;
        baseProfitAmount = gift.profitStars;

        snapshot = {
          giftId: gift.id,
          emoji: gift.emoji,
          recipientUsername: username ?? null,
          purchaseStars: gift.purchaseStars,
          profitStars: gift.profitStars,
          sellPriceStars: sellStars,
          referencePricePerStar: reference.perStar,
        };
      }

      const unitPrice =
        item.productType === "ordinary_gift"
          ? totalPrice / quantity
          : Math.round(totalPrice / quantity);

      if (
        !Number.isSafeInteger(totalPrice) ||
        totalPrice <= 0 ||
        !Number.isSafeInteger(unitPrice) ||
        unitPrice <= 0
      ) {
        throw new Error("Invalid calculated order amount");
      }

      preparedItems.push({
        id: crypto.randomUUID(),
        productType: item.productType,
        productRefId,
        variantKey,
        productTitle,
        quantity,
        currencyCode,
        unitPrice,
        totalPrice,
        baseCurrencyCode,
        basePurchaseAmount,
        baseProfitAmount,
        productSnapshot: JSON.stringify({
          ...snapshot,
          currencyCode,
          unitPrice,
          totalPrice,
          pricedAt: now.toISOString(),
        }),
      });
    }

    const subtotal = preparedItems.reduce(
      (sum, item) => sum + item.totalPrice,
      0,
    );

    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      throw new Error("Invalid order subtotal");
    }

    const orderId = crypto.randomUUID();
    const orderNumber = `ON-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);

    // ساخت عملیات دیتابیس؛ اجرای همه با هم و اتمیک
    const statements = [
      c.env.DB.prepare(
        `
        INSERT INTO orders (
          id,
          order_number,
          idempotency_key,
          telegram_user_id,
          status,
          currency_code,
          subtotal,
          discount_amount,
          total_amount,
          paid_amount,
          refunded_amount,
          customer_note,
          expires_at,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, ?, 'pending_payment', ?, ?, 0, ?, 0, 0, ?, ?, ?, ?)
      `,
      ).bind(
        orderId,
        orderNumber,
        body.idempotencyKey,
        session.telegramUserId,
        currencyCode,
        subtotal,
        subtotal,
        body.customerNote?.trim() || null,
        expiresAt.getTime(),
        now.getTime(),
        now.getTime(),
      ),

      ...preparedItems.map((item) =>
        c.env.DB.prepare(
          `
          INSERT INTO order_items (
            id,
            order_id,
            product_type,
            product_ref_id,
            variant_key,
            product_title,
            quantity,
            currency_code,
            unit_price,
            total_price,
            base_currency_code,
            base_purchase_amount,
            base_profit_amount,
            product_snapshot,
            created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        ).bind(
          item.id,
          orderId,
          item.productType,
          item.productRefId,
          item.variantKey,
          item.productTitle,
          item.quantity,
          item.currencyCode,
          item.unitPrice,
          item.totalPrice,
          item.baseCurrencyCode,
          item.basePurchaseAmount,
          item.baseProfitAmount,
          item.productSnapshot,
          now.getTime(),
        ),
      ),

      c.env.DB.prepare(
        `
        INSERT INTO order_status_history (
          id,
          order_id,
          previous_status,
          new_status,
          changed_by,
          description,
          created_at
        )
        VALUES (?, ?, NULL, 'pending_payment', NULL, ?, ?)
      `,
      ).bind(crypto.randomUUID(), orderId, "Order created", now.getTime()),
    ];

    await c.env.DB.batch(statements);

    return c.json({
      success: true,
      reused: false,
      order: {
        id: orderId,
        orderNumber,
        status: "pending_payment",
        currencyCode,
        subtotal,
        totalAmount: subtotal,
        expiresAt: expiresAt.toISOString(),
      },
      items: preparedItems.map((item) => ({
        id: item.id,
        productType: item.productType,
        productRefId: item.productRefId,
        variantKey: item.variantKey,
        productTitle: item.productTitle,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
    });
  } catch (error) {
    console.error("Create order API error:", error);

    // بررسی درخواست تکراری در صورت برخورد هم‌زمان
    const duplicate = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.idempotencyKey, body.idempotencyKey))
      .limit(1)
      .get()
      .catch(() => null);

    if (duplicate) {
      if (duplicate.telegramUserId !== session.telegramUserId) {
        return c.json({ success: false, message: "Idempotency conflict" }, 409);
      }

      return c.json({
        success: true,
        reused: true,
        order: duplicate,
      });
    }

    return c.json(
      {
        success: false,
        message: "Could not create order",
      },
      503,
    );
  }
});

app.post("/api/orders/:orderId/receipt-link", sessionAuth, async (c) => {
  const session = c.get("session");

  if (!session) {
    return c.json(
      {
        success: false,
        message: "Authentication required",
      },
      401,
    );
  }
  const orderId = c.req.param("orderId");

  const botUsername = c.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");

  if (!botUsername || !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(botUsername)) {
    return c.json(
      { success: false, message: "Telegram bot configuration is invalid" },
      503,
    );
  }

  const db = createDb(c.env.DB);

  try {
    const order = await db
      .select()
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.telegramUserId, session.telegramUserId),
        ),
      )
      .limit(1)
      .get();

    if (!order) {
      return c.json({ success: false, message: "Order not found" }, 404);
    }

    const now = new Date();

    if (
      order.status !== "pending_payment" ||
      !order.expiresAt ||
      order.expiresAt.getTime() <= now.getTime()
    ) {
      return c.json(
        { success: false, message: "Order is not available for payment" },
        409,
      );
    }

    const paymentIdempotencyKey = `order:${order.id}`;

    let payment = await db
      .select()
      .from(schema.payments)
      .where(eq(schema.payments.idempotencyKey, paymentIdempotencyKey))
      .limit(1)
      .get();

    if (payment && payment.status !== "pending") {
      return c.json(
        { success: false, message: "Payment is already being processed" },
        409,
      );
    }

    const paymentId = payment?.id ?? crypto.randomUUID();

    const tokenBytes = crypto.getRandomValues(new Uint8Array(24));
    const token = Array.from(tokenBytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    const tokenData = new TextEncoder().encode(token);
    const tokenDigest = await crypto.subtle.digest("SHA-256", tokenData);

    const tokenHash = Array.from(new Uint8Array(tokenDigest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    const tokenId = crypto.randomUUID();

    const expiresAt = new Date(
      Math.min(order.expiresAt.getTime(), now.getTime() + 50 * 60 * 1000),
    );

    const statements = [];

    if (!payment) {
      statements.push(
        c.env.DB.prepare(
          `
          INSERT INTO payments (
            id,
            order_id,
            telegram_user_id,
            payment_method,
            status,
            amount,
            currency_code,
            idempotency_key,
            created_at,
            updated_at
          )
          VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)
        `,
        ).bind(
          paymentId,
          order.id,
          session.telegramUserId,
          order.currencyCode === "TMN" ? "card_to_card" : "crypto",
          order.totalAmount,
          order.currencyCode,
          paymentIdempotencyKey,
          now.getTime(),
          now.getTime(),
        ),
      );
    }

    statements.push(
      c.env.DB.prepare(
        `
        UPDATE order_receipt_tokens
        SET revoked_at = ?
        WHERE order_id = ?
          AND used_at IS NULL
          AND revoked_at IS NULL
      `,
      ).bind(now.getTime(), order.id),
    );

    statements.push(
      c.env.DB.prepare(
        `
        INSERT INTO order_receipt_tokens (
          id,
          token_hash,
          order_id,
          payment_id,
          telegram_user_id,
          expires_at,
          created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      ).bind(
        tokenId,
        tokenHash,
        order.id,
        paymentId,
        session.telegramUserId,
        expiresAt.getTime(),
        now.getTime(),
      ),
    );

    await c.env.DB.batch(statements);

    return c.json({
      success: true,
      payment: {
        id: paymentId,
        amount: order.totalAmount,
        currencyCode: order.currencyCode,
        status: "pending",
      },
      receipt: {
        expiresAt: expiresAt.toISOString(),
        botUrl: `https://t.me/${botUsername}?start=receipt_${token}`,
      },
    });
  } catch (error) {
    console.error("Create receipt link error:", error);

    return c.json(
      { success: false, message: "Could not create receipt link" },
      503,
    );
  }
});

// ==========================================
// MINI APP — ORDER STATUS AND HISTORY
// ==========================================

// ==========================================
// MINI APP — RECENT USER ORDERS
// ==========================================

app.get("/api/orders", async (c) => {
  const session = c.get("session");

  try {
    const db = createDb(c.env.DB);

    // دریافت ۶ سفارش آخر کاربر
    const orders = await db
      .select({
        id: schema.orders.id,
        orderNumber: schema.orders.orderNumber,
        status: schema.orders.status,
        currencyCode: schema.orders.currencyCode,
        totalAmount: schema.orders.totalAmount,
        createdAt: schema.orders.createdAt,
        completedAt: schema.orders.completedAt,
      })
      .from(schema.orders)
      .where(eq(schema.orders.telegramUserId, session.telegramUserId))
      .orderBy(desc(schema.orders.createdAt))
      .limit(6)
      .all();

    // دریافت اقلام هر سفارش
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db
          .select({
            id: schema.orderItems.id,
            productType: schema.orderItems.productType,
            productTitle: schema.orderItems.productTitle,
            quantity: schema.orderItems.quantity,
            totalPrice: schema.orderItems.totalPrice,
            currencyCode: schema.orderItems.currencyCode,
          })
          .from(schema.orderItems)
          .where(eq(schema.orderItems.orderId, order.id))
          .all();

        return {
          ...order,
          items,
        };
      }),
    );

    return c.json({
      success: true,
      data: {
        orders: ordersWithItems,
      },
    });
  } catch (error) {
    console.error("Recent orders API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load recent orders",
      },
      500,
    );
  }
});

app.get("/api/orders/:orderId", async (c) => {
  const session = c.get("session");
  const orderId = c.req.param("orderId");

  try {
    const db = createDb(c.env.DB);

    // دریافت سفارش متعلق به کاربر واردشده
    const order = await db
      .select({
        id: schema.orders.id,
        orderNumber: schema.orders.orderNumber,
        status: schema.orders.status,
        currencyCode: schema.orders.currencyCode,
        subtotal: schema.orders.subtotal,
        discountAmount: schema.orders.discountAmount,
        totalAmount: schema.orders.totalAmount,
        paidAmount: schema.orders.paidAmount,
        refundedAmount: schema.orders.refundedAmount,
        customerNote: schema.orders.customerNote,
        createdAt: schema.orders.createdAt,
        updatedAt: schema.orders.updatedAt,
        paidAt: schema.orders.paidAt,
        completedAt: schema.orders.completedAt,
      })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.id, orderId),
          eq(schema.orders.telegramUserId, session.telegramUserId),
        ),
      )
      .limit(1)
      .get();

    if (!order) {
      return c.json({ success: false, message: "Order not found" }, 404);
    }

    // دریافت اقلام سفارش
    const items = await db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, orderId))
      .orderBy(schema.orderItems.createdAt)
      .all();

    // دریافت تاریخچه تغییر وضعیت
    const statusHistory = await db
      .select({
        id: schema.orderStatusHistory.id,
        previousStatus: schema.orderStatusHistory.previousStatus,
        newStatus: schema.orderStatusHistory.newStatus,
        changedBy: schema.orderStatusHistory.changedBy,
        description: schema.orderStatusHistory.description,
        createdAt: schema.orderStatusHistory.createdAt,
      })
      .from(schema.orderStatusHistory)
      .where(eq(schema.orderStatusHistory.orderId, orderId))
      .orderBy(schema.orderStatusHistory.createdAt)
      .all();

    return c.json({
      success: true,
      data: {
        order,
        items,
        statusHistory,
      },
    });
  } catch (error) {
    console.error("Order details API error:", error);

    return c.json({ success: false, message: "Could not load order" }, 500);
  }
});

// ==========================================
// MINI APP — USER NOTIFICATIONS
// ==========================================

app.get("/api/notifications", sessionAuth, async (c) => {
  const session = c.get("session");

  try {
    const db = createDb(c.env.DB);

    const requestedLimit = Number(
      new URL(c.req.url).searchParams.get("limit") ?? 20,
    );

    const limit = Number.isFinite(requestedLimit)
      ? Math.min(50, Math.max(1, Math.floor(requestedLimit)))
      : 20;

    // دریافت اعلان‌های کاربر
    const notifications = await db
      .select({
        id: schema.userNotifications.id,
        orderId: schema.userNotifications.orderId,
        notificationType: schema.userNotifications.notificationType,
        title: schema.userNotifications.title,
        body: schema.userNotifications.body,
        payload: schema.userNotifications.payload,
        readAt: schema.userNotifications.readAt,
        createdAt: schema.userNotifications.createdAt,
      })
      .from(schema.userNotifications)
      .where(
        eq(
          schema.userNotifications.recipientTelegramUserId,
          session.telegramUserId,
        ),
      )
      .orderBy(desc(schema.userNotifications.createdAt))
      .limit(limit)
      .all();

    // تعداد اعلان‌های خوانده‌نشده
    const unreadResult = await db
      .select({
        unreadCount: sql<number>`count(*)`,
      })
      .from(schema.userNotifications)
      .where(
        and(
          eq(
            schema.userNotifications.recipientTelegramUserId,
            session.telegramUserId,
          ),
          isNull(schema.userNotifications.readAt),
        ),
      )
      .get();

    return c.json({
      success: true,
      data: {
        notifications,
        unreadCount: Number(unreadResult?.unreadCount ?? 0),
      },
    });
  } catch (error) {
    console.error("Notifications API error:", error);

    return c.json(
      { success: false, message: "Could not load notifications" },
      500,
    );
  }
});

// ==========================================
// MINI APP — MARK NOTIFICATION AS READ
// ==========================================

app.post("/api/notifications/:notificationId/read", sessionAuth, async (c) => {
  const session = c.get("session");
  const notificationId = c.req.param("notificationId");

  try {
    const db = createDb(c.env.DB);

    // فقط اعلان متعلق به همین کاربر قابل تغییر است
    await db
      .update(schema.userNotifications)
      .set({
        readAt: new Date(),
      })
      .where(
        and(
          eq(schema.userNotifications.id, notificationId),
          eq(
            schema.userNotifications.recipientTelegramUserId,
            session.telegramUserId,
          ),
          isNull(schema.userNotifications.readAt),
        ),
      );

    // بررسی وجود اعلان و دریافت زمان خوانده‌شدن
    const notification = await db
      .select({
        id: schema.userNotifications.id,
        readAt: schema.userNotifications.readAt,
      })
      .from(schema.userNotifications)
      .where(
        and(
          eq(schema.userNotifications.id, notificationId),
          eq(
            schema.userNotifications.recipientTelegramUserId,
            session.telegramUserId,
          ),
        ),
      )
      .limit(1)
      .get();

    if (!notification) {
      return c.json({ success: false, message: "Notification not found" }, 404);
    }

    return c.json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return c.json(
      { success: false, message: "Could not update notification" },
      500,
    );
  }
});

// دریافت اطلاعات پروفایل کاربر

app.get("/api/profile", sessionAuth, async (c) => {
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
        profileHeaderImage: schema.telegramMiniappUsers.profileHeaderImage,
        isPremium: schema.telegramMiniappUsers.isPremium,
        createdAt: schema.telegramMiniappUsers.createdAt,
      })
      .from(schema.telegramMiniappUsers)
      .where(
        eq(schema.telegramMiniappUsers.telegramUserId, session.telegramUserId),
      )
      .limit(1)
      .get();

    if (!profile) {
      return c.json({ success: false, message: "User profile not found" }, 404);
    }

    // بررسی مالک اصلی بودن حساب تلگرام
    const telegramAccount = await db
      .select({
        accountType: schema.telegramAccounts.accountType,
        status: schema.telegramAccounts.status,
      })
      .from(schema.telegramAccounts)
      .where(eq(schema.telegramAccounts.telegramUserId, session.telegramUserId))
      .limit(1)
      .get();

    const isOwner =
      telegramAccount?.accountType === "owner" &&
      telegramAccount?.status === "active";

    // محاسبه مجموع دائمی Stars خریداری‌شده کاربر
    const starsLedgerResult = await db
      .select({
        total: sql<number>`COALESCE(SUM(${schema.starsLedger.starsDelta}), 0)`,
      })
      .from(schema.starsLedger)
      .where(eq(schema.starsLedger.telegramUserId, session.telegramUserId))
      .get();

    const purchasedStars = Number(starsLedgerResult?.total ?? 0);

    return c.json({
      success: true,
      profile: {
        ...profile,
        isOwner,
        purchasedStars,
      },
    });
  } catch (error) {
    console.error("Profile API error:", error);

    return c.json(
      {
        success: false,
        message: "Could not load profile",
      },
      500,
    );
  }
});

// دریافت اطلاعات کیف پول کاربر
app.get("/api/wallet", sessionAuth, async (c) => {
  try {
    // دریافت نشست تأییدشده توسط Middleware مرکزی
    const session = c.get("session");

    const db = createDb(c.env.DB);

    // پیدا کردن کیف پول کاربر
    const wallet = await db
      .select()
      .from(schema.wallets)
      .where(eq(schema.wallets.telegramUserId, session.telegramUserId))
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
          eq(schema.walletTransactions.telegramUserId, session.telegramUserId),
        ),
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
        balance: giftBalance + refundBalance + purchasedBalance,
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
      500,
    );
  }
});

// ==========================================
// TELEGRAM NOTIFICATION OUTBOX PROCESSOR
// ==========================================

async function processNotificationOutbox(
  database: D1Database,
  botToken: string,
): Promise<void> {
  if (!botToken) {
    console.error("Telegram bot token is missing");
    return;
  }

  const now = Date.now();
  const staleLockBefore = now - 10 * 60 * 1000;

  const dueNotifications = await database
    .prepare(
      `
      SELECT
        id,
        recipient_telegram_user_id AS recipientTelegramUserId,
        payload,
        attempt_count AS attemptCount,
        max_attempts AS maxAttempts
      FROM notification_outbox
      WHERE status = 'pending'
        AND next_attempt_at <= ?
        AND (locked_at IS NULL OR locked_at < ?)
      ORDER BY created_at ASC
      LIMIT 10
      `,
    )
    .bind(now, staleLockBefore)
    .all<{
      id: string;
      recipientTelegramUserId: string;
      payload: string;
      attemptCount: number;
      maxAttempts: number;
    }>();

  for (const notification of dueNotifications.results ?? []) {
    const lockedAt = Date.now();

    // گرفتن قفل برای جلوگیری از ارسال هم‌زمان تکراری
    const claim = await database
      .prepare(
        `
        UPDATE notification_outbox
        SET locked_at = ?, updated_at = ?
        WHERE id = ?
          AND status = 'pending'
          AND next_attempt_at <= ?
          AND (locked_at IS NULL OR locked_at < ?)
        `,
      )
      .bind(
        lockedAt,
        lockedAt,
        notification.id,
        lockedAt,
        lockedAt - 10 * 60 * 1000,
      )
      .run();

    if (claim.meta.changes !== 1) {
      continue;
    }

    const attemptNumber = notification.attemptCount + 1;

    try {
      const payload = JSON.parse(notification.payload) as {
        text?: unknown;
        parse_mode?: unknown;
        disable_web_page_preview?: unknown;
      };

      if (typeof payload.text !== "string" || !payload.text.trim()) {
        throw new Error("Invalid Telegram notification payload");
      }

      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            chat_id: notification.recipientTelegramUserId,
            text: payload.text,
            ...(typeof payload.parse_mode === "string"
              ? { parse_mode: payload.parse_mode }
              : {}),
            ...(typeof payload.disable_web_page_preview === "boolean"
              ? {
                  disable_web_page_preview: payload.disable_web_page_preview,
                }
              : {}),
          }),
        },
      );

      const telegramResult = (await telegramResponse.json()) as {
        ok?: boolean;
        description?: string;
      };

      if (!telegramResponse.ok || telegramResult.ok !== true) {
        throw new Error(
          telegramResult.description ?? "Telegram message delivery failed",
        );
      }

      // ارسال موفق
      await database
        .prepare(
          `
          UPDATE notification_outbox
          SET
            status = 'sent',
            sent_at = ?,
            locked_at = NULL,
            last_error = NULL,
            updated_at = ?
          WHERE id = ?
            AND locked_at = ?
          `,
        )
        .bind(Date.now(), Date.now(), notification.id, lockedAt)
        .run();

      console.log("Notification sent:", notification.id);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      const failedPermanently = attemptNumber >= notification.maxAttempts;

      const retryDelay = Math.min(
        60 * 60 * 1000,
        30_000 * 2 ** (attemptNumber - 1),
      );

      const nextAttemptAt = Date.now() + retryDelay;

      await database
        .prepare(
          `
          UPDATE notification_outbox
          SET
            status = ?,
            attempt_count = ?,
            next_attempt_at = ?,
            locked_at = NULL,
            last_error = ?,
            updated_at = ?
          WHERE id = ?
            AND locked_at = ?
          `,
        )
        .bind(
          failedPermanently ? "failed" : "pending",
          attemptNumber,
          nextAttemptAt,
          errorMessage.slice(0, 1000),
          Date.now(),
          notification.id,
          lockedAt,
        )
        .run();

      console.error("Notification delivery failed:", {
        id: notification.id,
        attempt: attemptNumber,
        permanentlyFailed: failedPermanently,
        error: errorMessage,
      });
    }
  }
}

export default {
  fetch: app.fetch,

  async scheduled(controller: ScheduledController, env: Bindings) {
    try {
      await processNotificationOutbox(env.DB, env.TELEGRAM_BOT_TOKEN);

      if (controller.cron !== "0 */3 * * *") {
        return;
      }

      console.log(
        "Pricing update started:",
        controller.cron,
        new Date(controller.scheduledTime).toISOString(),
      );

      const db = createDb(env.DB);
      const pricingResult = await collectPricingRates();
      const saveResult = await persistPricingRates(db, pricingResult);

      console.log("Pricing update completed:", JSON.stringify(saveResult));

      if (!saveResult.success) {
        throw new Error("No exchange rates were saved");
      }
    } catch (error) {
      console.error("Scheduled task failed:", error);
      throw error;
    }
  },
};

export type App = typeof app;
