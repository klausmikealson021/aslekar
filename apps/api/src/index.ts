
import { Hono } from "hono";
import { cors } from "hono/cors";
import { safeValidate } from "@tma.js/init-data";
import { createDb } from "./db/index.js";
import * as schema from "./db/schema.js";
import type { D1Database } from "@cloudflare/workers-types";

type Bindings = {
  DB: D1Database;
  APP_ENV: "development" | "production";
  APP_NAME: string;
  OWNER_TELEGRAM_ID: string;
  JWT_SECRET: string;
  TELEGRAM_BOT_TOKEN: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// CORS: اجازه ارتباط از دامنه Mini App
app.use(
  "*",
  cors({
    origin: ["https://aslekar-dv1.pages.dev"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type"],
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

    // ثبت یا به‌روزرسانی اطلاعات اصلی کاربر
    await db
      .insert(schema.telegramMiniappUsers)
      .values({
        telegramUserId,
        firstName: telegramUser.first_name ?? null,
        lastName: telegramUser.last_name ?? null,
        username: telegramUser.username ?? null,
        languageCode: telegramUser.language_code ?? null,
        photoUrl: telegramUser.photo_url ?? null,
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

export default app;

export type App = typeof app;
