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

const adminBotAuth = createMiddleware<AdminEnv>(async (c, next) => {
  const secret = c.env.ADMIN_BOT_API_SECRET;
  const authorization = c.req.header("Authorization");

  if (
    !secret ||
    !authorization ||
    !safeEqual(authorization, `Bearer ${secret}`)
  ) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }

  await next();
});

admin.use("*", adminBotAuth);

admin.post("/auth/check", async (c) => {
  let body: { telegramUserId?: unknown };

  try {
    body = await c.req.json();
  } catch {
    return c.json({ success: false, message: "Invalid request" }, 400);
  }

  const telegramUserId = body.telegramUserId;

  if (
    typeof telegramUserId !== "string" ||
    !/^\d{1,20}$/.test(telegramUserId)
  ) {
    return c.json({ success: false, message: "Invalid user ID" }, 400);
  }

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
