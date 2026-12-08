import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { and, eq } from "drizzle-orm";
import type { D1Database } from "@cloudflare/workers-types";
import { createDb } from "../../db/index.js";
import * as schema from "../../db/schema.js";

type AdminEnv = {
  Bindings: {
    DB: D1Database;
    ADMIN_BOT_API_SECRET: string;
    OWNER_TELEGRAM_ID: string;
  };
  Variables: {
    adminTelegramUserId: string;
  };
};

const admin = new Hono<AdminEnv>();

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));

  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }

  return bytes;
}

const adminBotAuth = createMiddleware<AdminEnv>(async (c, next) => {
  const secret = c.env.ADMIN_BOT_API_SECRET;
  const authorization = c.req.header("Authorization");
  const telegramUserId = c.req.header("X-Admin-Telegram-User-Id") ?? "";
  const timestamp = c.req.header("X-Admin-Timestamp") ?? "";
  const signature = c.req.header("X-Admin-Signature") ?? "";

  if (
    !secret ||
    !authorization ||
    !safeEqual(authorization, `Bearer ${secret}`) ||
    !/^\d{1,20}$/.test(telegramUserId) ||
    !/^\d{10}$/.test(timestamp) ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }

  const requestTime = Number(timestamp);
  const currentTime = Math.floor(Date.now() / 1000);

  if (Math.abs(currentTime - requestTime) > 60) {
    return c.json({ success: false, message: "Expired request" }, 401);
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );

  const validSignature = await crypto.subtle.verify(
    "HMAC",
    key,
    hexToBytes(signature),
    new TextEncoder().encode(`${timestamp}.${telegramUserId}`),
  );

  if (!validSignature) {
    return c.json({ success: false, message: "Invalid signature" }, 401);
  }

  c.set("adminTelegramUserId", telegramUserId);

  await next();
});

admin.use("*", adminBotAuth);

admin.post("/auth/check", async (c) => {
  const telegramUserId = c.get("adminTelegramUserId");
  const db = createDb(c.env.DB);
  const isOwner = telegramUserId === c.env.OWNER_TELEGRAM_ID;

  if (isOwner) {
    await db
      .insert(schema.telegramAccounts)
      .values({
        telegramUserId,
        accountType: "owner",
        status: "active",
        description: "System owner",
      })
      .onConflictDoUpdate({
        target: schema.telegramAccounts.telegramUserId,
        set: {
          accountType: "owner",
          status: "active",
          updatedAt: new Date(),
        },
      });
  }

  const account = await db
    .select({
      telegramUserId: schema.telegramAccounts.telegramUserId,
      accountType: schema.telegramAccounts.accountType,
      status: schema.telegramAccounts.status,
    })
    .from(schema.telegramAccounts)
    .where(eq(schema.telegramAccounts.telegramUserId, telegramUserId))
    .limit(1)
    .get();

  if (!account || account.status !== "active") {
    await db.insert(schema.auditLogs).values({
      actorTelegramUserId: account?.telegramUserId ?? null,
      actionKey: "admin.auth.denied",
      resourceType: "admin_auth",
      resourceId: telegramUserId,
      result: "denied",
      description: "Admin authentication denied",
    });

    return c.json({ success: false, message: "Access denied" }, 403);
  }

  const permissions = isOwner
    ? ["*"]
    : (
        await db
          .select({
            permissionKey: schema.telegramAccountPermissions.permissionKey,
          })
          .from(schema.telegramAccountPermissions)
          .where(
            and(
              eq(
                schema.telegramAccountPermissions.telegramUserId,
                telegramUserId,
              ),
              eq(schema.telegramAccountPermissions.isGranted, true),
            ),
          )
      ).map((item) => item.permissionKey);

  if (!isOwner && permissions.length === 0) {
    await db.insert(schema.auditLogs).values({
      actorTelegramUserId: telegramUserId,
      actionKey: "admin.auth.denied",
      resourceType: "admin_auth",
      resourceId: telegramUserId,
      result: "denied",
      description: "No active permissions",
    });

    return c.json({ success: false, message: "No permissions" }, 403);
  }

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: telegramUserId,
    actionKey: "admin.auth.success",
    resourceType: "admin_auth",
    resourceId: telegramUserId,
    result: "success",
    description: "Admin authenticated",
  });

  return c.json({
    success: true,
    accountType: account.accountType,
    permissions,
  });
});

export default admin;
