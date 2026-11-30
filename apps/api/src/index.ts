
import { Hono } from "hono";
import { cors } from "hono/cors";
import { safeValidate } from "@tma.js/init-data";
import { createDb } from "./db/index.js";
import * as schema from "./db/schema.js";
import type { D1Database } from "@cloudflare/workers-types";
import { and, desc, eq, sql } from "drizzle-orm";

type Bindings = {
  DB: D1Database;
  APP_ENV: "development" | "production";
  APP_NAME: string;
  OWNER_TELEGRAM_ID: string;
  JWT_SECRET: string;
  TELEGRAM_BOT_TOKEN: string;
};

const app = new Hono<{ Bindings: Bindings }>();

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
      { success: false, message: "Authentication service is not configured" },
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
      { success: false, message: "Telegram user information is missing" },
      401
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

    // ثبت یک نشست جدید برای این ورود
    const sessionId = crypto.randomUUID();

    await db.insert(schema.telegramMiniappSessions).values({
      id: sessionId,
      telegramUserId,
      authDate,
      canSendAfter: result.data.can_send_after ?? null,
      queryId: result.data.query_id ?? null,
      startParam: result.data.start_param ?? null,
      chatInstance: result.data.chat_instance ?? null,
      createdAt: now,
    });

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
app.get("/api/profile", async (c) => {
  try {
    // دریافت شناسه نشست از هدر درخواست
    const authorization = c.req.header("Authorization");
    const sessionId = authorization?.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!sessionId) {
      return c.json(
        { success: false, message: "Authentication required" },
        401
      );
    }

    const db = createDb(c.env.DB);

    // پیدا کردن کاربر از روی نشست
    const session = await db
      .select({
        telegramUserId: schema.telegramMiniappSessions.telegramUserId,
      })
      .from(schema.telegramMiniappSessions)
      .where(eq(schema.telegramMiniappSessions.id, sessionId))
      .limit(1)
      .get();

    if (!session) {
      return c.json(
        { success: false, message: "Invalid session" },
        401
      );
    }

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
    // دریافت شناسه نشست از هدر درخواست
    const authorization = c.req.header("Authorization");
    const sessionId = authorization?.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!sessionId) {
      return c.json(
        { success: false, message: "Authentication required" },
        401
      );
    }

    const db = createDb(c.env.DB);

    // پیدا کردن کاربر از روی نشست ثبت‌شده در دیتابیس
    const session = await db
      .select({
        telegramUserId: schema.telegramMiniappSessions.telegramUserId,
      })
      .from(schema.telegramMiniappSessions)
      .where(eq(schema.telegramMiniappSessions.id, sessionId))
      .limit(1)
      .get();

    if (!session) {
      return c.json(
        { success: false, message: "Invalid session" },
        401
      );
    }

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
      500
    );
  }
});

export default app;

export type App = typeof app;
