import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { and, desc, eq, gte, inArray, or, sql } from "drizzle-orm";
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

// ==========================================
// ADMIN — USER MANAGEMENT
// ==========================================

admin.get("/users", async (c) => {
  const filter = c.req.query("filter") ?? "all";

  if (!["all", "with_orders", "without_orders"].includes(filter)) {
    return c.json({ success: false, message: "Invalid user filter" }, 400);
  }

  const requestedOffset = Number(c.req.query("offset") ?? 0);

  const offset = Number.isSafeInteger(requestedOffset)
    ? Math.min(Math.max(requestedOffset, 0), 100000)
    : 0;

  const db = createDb(c.env.DB);

  const filterCondition =
    filter === "with_orders"
      ? sql`EXISTS (
          SELECT 1 FROM orders
          WHERE orders.telegram_user_id =
            ${schema.telegramMiniappUsers.telegramUserId}
        )`
      : filter === "without_orders"
        ? sql`NOT EXISTS (
            SELECT 1 FROM orders
            WHERE orders.telegram_user_id =
              ${schema.telegramMiniappUsers.telegramUserId}
          )`
        : undefined;

  // دریافت کاربران بدون محاسبه آمار در همین کوئری
  const results = await db
    .select({
      telegramUserId: schema.telegramMiniappUsers.telegramUserId,
      firstName: schema.telegramMiniappUsers.firstName,
      lastName: schema.telegramMiniappUsers.lastName,
      username: schema.telegramMiniappUsers.username,
      createdAt: schema.telegramMiniappUsers.createdAt,
      lastSeenAt: schema.telegramMiniappUsers.lastSeenAt,
    })
    .from(schema.telegramMiniappUsers)
    .where(filterCondition)
    .orderBy(desc(schema.telegramMiniappUsers.createdAt))
    .limit(7)
    .offset(offset)
    .all();

  const hasMore = results.length > 6;
  const users = results.slice(0, 6);

  // اگر کاربری وجود نداشت، نیازی به دریافت آمار نیست
  if (users.length === 0) {
    return c.json({
      success: true,
      users: [],
      hasMore: false,
      nextOffset: null,
    });
  }

  // شناسه کاربران همین صفحه
  const userIds = users.map((user) => user.telegramUserId);

  // دریافت تعداد سفارش‌های هر کاربر به‌صورت گروه‌بندی‌شده
  const orderStats = await db
    .select({
      telegramUserId: schema.orders.telegramUserId,
      totalOrders: sql<number>`COUNT(*)`,
      completedOrders: sql<number>`SUM(
        CASE WHEN ${schema.orders.status} = 'completed'
        THEN 1 ELSE 0 END
      )`,
    })
    .from(schema.orders)
    .where(inArray(schema.orders.telegramUserId, userIds))
    .groupBy(schema.orders.telegramUserId)
    .all();

  // دریافت مجموع Stars هر کاربر به‌صورت مستقل
  const starsStats = await db
    .select({
      telegramUserId: schema.starsLedger.telegramUserId,
      purchasedStars: sql<number>`COALESCE(SUM(${schema.starsLedger.starsDelta}), 0)`,
    })
    .from(schema.starsLedger)
    .where(inArray(schema.starsLedger.telegramUserId, userIds))
    .groupBy(schema.starsLedger.telegramUserId)
    .all();

  // ساخت نقشه آمار بر اساس شناسه واقعی هر کاربر
  const orderStatsMap = new Map(
    orderStats.map((item) => [
      item.telegramUserId,
      {
        totalOrders: Number(item.totalOrders ?? 0),
        completedOrders: Number(item.completedOrders ?? 0),
      },
    ]),
  );

  const starsStatsMap = new Map(
    starsStats.map((item) => [
      item.telegramUserId,
      Number(item.purchasedStars ?? 0),
    ]),
  );

  // اتصال آمار به کاربر متناظر
  const usersWithStats = users.map((user) => ({
    ...user,
    totalOrders: orderStatsMap.get(user.telegramUserId)?.totalOrders ?? 0,
    completedOrders:
      orderStatsMap.get(user.telegramUserId)?.completedOrders ?? 0,
    purchasedStars: starsStatsMap.get(user.telegramUserId) ?? 0,
  }));

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: c.get("adminTelegramUserId"),
    actionKey: "admin.users.list",
    resourceType: "users",
    result: "success",
    description: "Admin viewed user list",
    metadata: JSON.stringify({
      filter,
      resultCount: users.length,
      offset,
      hasMore,
    }),
  });

  return c.json({
    success: true,
    users: usersWithStats,
    hasMore,
    nextOffset: hasMore ? offset + users.length : null,
  });
});

// جستجوی مستقل کاربر با Telegram ID یا Username
admin.get("/users/search", async (c) => {
  const query = c.req.query("q")?.trim() ?? "";
  const normalizedQuery = query.replace(/^@/, "");

  const isTelegramId = /^\d{1,20}$/.test(normalizedQuery);
  const isUsername = /^[a-zA-Z0-9_]{5,32}$/.test(normalizedQuery);

  if (!isTelegramId && !isUsername) {
    return c.json(
      {
        success: false,
        message: "Invalid Telegram username or ID",
      },
      400,
    );
  }

  const db = createDb(c.env.DB);

  const condition = isTelegramId
    ? eq(schema.telegramMiniappUsers.telegramUserId, normalizedQuery)
    : eq(
        sql`lower(${schema.telegramMiniappUsers.username})`,
        normalizedQuery.toLowerCase(),
      );

  const matches = await db
    .select({
      telegramUserId: schema.telegramMiniappUsers.telegramUserId,
    })
    .from(schema.telegramMiniappUsers)
    .where(condition)
    .limit(2)
    .all();

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: c.get("adminTelegramUserId"),
    actionKey: "admin.users.search",
    resourceType: "user",
    resourceId: matches.length === 1 ? matches[0].telegramUserId : null,
    result: "success",
    description: "Admin searched for a Mini App user",
    metadata: JSON.stringify({
      searchType: isTelegramId ? "telegram_id" : "username",
      matchCount: matches.length,
    }),
  });

  if (matches.length === 0) {
    return c.json(
      {
        success: false,
        message: "User not found",
      },
      404,
    );
  }

  if (matches.length > 1) {
    return c.json(
      {
        success: false,
        message: "Multiple users found",
      },
      409,
    );
  }

  return c.json({
    success: true,
    telegramUserId: matches[0].telegramUserId,
  });
});

// دریافت جزئیات کامل یک کاربر
admin.get("/users/:telegramUserId", async (c) => {
  const telegramUserId = c.req.param("telegramUserId");

  if (!/^\d{1,20}$/.test(telegramUserId)) {
    return c.json({ success: false, message: "Invalid Telegram user ID" }, 400);
  }

  const db = createDb(c.env.DB);

  const user = await db
    .select({
      telegramUserId: schema.telegramMiniappUsers.telegramUserId,
      firstName: schema.telegramMiniappUsers.firstName,
      lastName: schema.telegramMiniappUsers.lastName,
      username: schema.telegramMiniappUsers.username,
      createdAt: schema.telegramMiniappUsers.createdAt,
      lastSeenAt: schema.telegramMiniappUsers.lastSeenAt,
    })
    .from(schema.telegramMiniappUsers)
    .where(eq(schema.telegramMiniappUsers.telegramUserId, telegramUserId))
    .limit(1)
    .get();

  if (!user) {
    return c.json({ success: false, message: "User not found" }, 404);
  }

  const stats = await db
    .select({
      totalOrders: sql<number>`(
        SELECT COUNT(*) FROM orders
        WHERE telegram_user_id = ${telegramUserId}
      )`,
      completedOrders: sql<number>`(
        SELECT COUNT(*) FROM orders
        WHERE telegram_user_id = ${telegramUserId}
          AND status = 'completed'
      )`,
      pendingPaymentOrders: sql<number>`(
        SELECT COUNT(*) FROM orders
        WHERE telegram_user_id = ${telegramUserId}
          AND status = 'pending_payment'
      )`,
      cancelledOrders: sql<number>`(
        SELECT COUNT(*) FROM orders
        WHERE telegram_user_id = ${telegramUserId}
          AND status = 'cancelled'
      )`,
    })
    .from(schema.telegramMiniappUsers)
    .where(eq(schema.telegramMiniappUsers.telegramUserId, telegramUserId))
    .get();

  const completedAmounts = await db
    .select({
      currencyCode: schema.orders.currencyCode,
      totalAmount: sql<number>`SUM(${schema.orders.totalAmount})`,
    })
    .from(schema.orders)
    .where(
      and(
        eq(schema.orders.telegramUserId, telegramUserId),
        eq(schema.orders.status, "completed"),
      ),
    )
    .groupBy(schema.orders.currencyCode)
    .all();

  const recentOrders = await db
    .select({
      id: schema.orders.id,
      orderNumber: schema.orders.orderNumber,
      status: schema.orders.status,
      totalAmount: schema.orders.totalAmount,
      currencyCode: schema.orders.currencyCode,
      createdAt: schema.orders.createdAt,
    })
    .from(schema.orders)
    .where(eq(schema.orders.telegramUserId, telegramUserId))
    .orderBy(desc(schema.orders.createdAt))
    .limit(3)
    .all();

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: c.get("adminTelegramUserId"),
    actionKey: "admin.users.view",
    resourceType: "user",
    resourceId: telegramUserId,
    result: "success",
    description: "Admin viewed user details",
  });

  return c.json({
    success: true,
    user,
    stats,
    completedAmounts,
    recentOrders,
  });
});

// دریافت تمام سفارش‌های یک کاربر با صفحه‌بندی
admin.get("/users/:telegramUserId/orders", async (c) => {
  const telegramUserId = c.req.param("telegramUserId");

  if (!/^\d{1,20}$/.test(telegramUserId)) {
    return c.json({ success: false, message: "Invalid Telegram user ID" }, 400);
  }

  const requestedLimit = Number(c.req.query("limit") ?? 6);
  const requestedOffset = Number(c.req.query("offset") ?? 0);

  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(Math.floor(requestedLimit), 1), 50)
    : 6;

  const offset = Number.isSafeInteger(requestedOffset)
    ? Math.min(Math.max(requestedOffset, 0), 100000)
    : 0;

  const db = createDb(c.env.DB);

  const results = await db
    .select({
      id: schema.orders.id,
      orderNumber: schema.orders.orderNumber,
      telegramUserId: schema.orders.telegramUserId,
      username: schema.telegramMiniappUsers.username,
      status: schema.orders.status,
      totalAmount: schema.orders.totalAmount,
      paidAmount: schema.orders.paidAmount,
      currencyCode: schema.orders.currencyCode,
      createdAt: schema.orders.createdAt,
    })
    .from(schema.orders)
    .leftJoin(
      schema.telegramMiniappUsers,
      eq(
        schema.orders.telegramUserId,
        schema.telegramMiniappUsers.telegramUserId,
      ),
    )
    .where(eq(schema.orders.telegramUserId, telegramUserId))
    .orderBy(desc(schema.orders.createdAt))
    .limit(limit + 1)
    .offset(offset)
    .all();

  const hasMore = results.length > limit;
  const orders = results.slice(0, limit);

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: c.get("adminTelegramUserId"),
    actionKey: "admin.users.orders.list",
    resourceType: "user",
    resourceId: telegramUserId,
    result: "success",
    description: "Admin viewed user orders",
    metadata: JSON.stringify({
      resultCount: orders.length,
      offset,
      hasMore,
    }),
  });

  return c.json({
    success: true,
    orders,
    hasMore,
    nextOffset: hasMore ? offset + orders.length : null,
  });
});

// ==========================================
// ADMIN — ORDER MANAGEMENT
// ==========================================

// نمایش سفارش‌های اخیر
admin.get("/orders", async (c) => {
  const db = createDb(c.env.DB);
  const requestedLimit = Number(c.req.query("limit") ?? 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(Math.floor(requestedLimit), 1), 50)
    : 10;

  const orders = await db
    .select({
      id: schema.orders.id,
      orderNumber: schema.orders.orderNumber,
      telegramUserId: schema.orders.telegramUserId,
      username: schema.telegramMiniappUsers.username,
      status: schema.orders.status,
      totalAmount: schema.orders.totalAmount,
      paidAmount: schema.orders.paidAmount,
      currencyCode: schema.orders.currencyCode,
      createdAt: schema.orders.createdAt,
    })
    .from(schema.orders)
    .leftJoin(
      schema.telegramMiniappUsers,
      eq(
        schema.orders.telegramUserId,
        schema.telegramMiniappUsers.telegramUserId,
      ),
    )
    .orderBy(desc(schema.orders.createdAt))
    .limit(limit)
    .all();

  return c.json({
    success: true,
    orders,
  });
});

// جستجوی سفارش با شماره یا شناسه سفارش
admin.get("/orders/search", async (c) => {
  const query = c.req.query("q")?.trim();

  if (!query || query.length < 3 || query.length > 64) {
    return c.json(
      {
        success: false,
        message: "Invalid search query",
      },
      400,
    );
  }

  const db = createDb(c.env.DB);
  const normalizedQuery = query.toUpperCase();

  const orders = await db
    .select({
      id: schema.orders.id,
      orderNumber: schema.orders.orderNumber,
      telegramUserId: schema.orders.telegramUserId,
      username: schema.telegramMiniappUsers.username,
      status: schema.orders.status,
      totalAmount: schema.orders.totalAmount,
      paidAmount: schema.orders.paidAmount,
      currencyCode: schema.orders.currencyCode,
      createdAt: schema.orders.createdAt,
    })
    .from(schema.orders)
    .leftJoin(
      schema.telegramMiniappUsers,
      eq(
        schema.orders.telegramUserId,
        schema.telegramMiniappUsers.telegramUserId,
      ),
    )
    .where(
      or(
        eq(schema.orders.orderNumber, normalizedQuery),
        eq(schema.orders.id, query),
      ),
    )
    .limit(50)
    .all();

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: c.get("adminTelegramUserId"),
    actionKey: "admin.orders.search",
    resourceType: "orders",
    result: "success",
    description: "Admin searched orders by order number or ID",
    metadata: JSON.stringify({
      resultCount: orders.length,
    }),
  });

  return c.json({
    success: true,
    orders,
  });
});

// جستجوی سفارش‌های یک کاربر در ۳۰ روز گذشته
admin.get("/orders/search/user", async (c) => {
  const query = c.req.query("q")?.trim() ?? "";
  const normalizedQuery = query.replace(/^@/, "").toLowerCase();

  if (!/^(?:\d{1,20}|[a-zA-Z0-9_]{5,32})$/.test(normalizedQuery)) {
    return c.json(
      {
        success: false,
        message: "Invalid Telegram username or ID",
      },
      400,
    );
  }

  const requestedLimit = Number(c.req.query("limit") ?? 6);
  const requestedOffset = Number(c.req.query("offset") ?? 0);

  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(Math.floor(requestedLimit), 1), 50)
    : 6;

  const offset = Number.isFinite(requestedOffset)
    ? Math.min(Math.max(Math.floor(requestedOffset), 0), 100000)
    : 0;

  const db = createDb(c.env.DB);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const userCondition = /^\d+$/.test(normalizedQuery)
    ? eq(schema.orders.telegramUserId, normalizedQuery)
    : eq(sql`lower(${schema.telegramMiniappUsers.username})`, normalizedQuery);

  const results = await db
    .select({
      id: schema.orders.id,
      orderNumber: schema.orders.orderNumber,
      telegramUserId: schema.orders.telegramUserId,
      username: schema.telegramMiniappUsers.username,
      status: schema.orders.status,
      totalAmount: schema.orders.totalAmount,
      paidAmount: schema.orders.paidAmount,
      currencyCode: schema.orders.currencyCode,
      createdAt: schema.orders.createdAt,
    })
    .from(schema.orders)
    .leftJoin(
      schema.telegramMiniappUsers,
      eq(
        schema.orders.telegramUserId,
        schema.telegramMiniappUsers.telegramUserId,
      ),
    )
    .where(and(userCondition, gte(schema.orders.createdAt, thirtyDaysAgo)))
    .orderBy(desc(schema.orders.createdAt))
    .limit(limit + 1)
    .offset(offset)
    .all();

  const hasMore = results.length > limit;
  const orders = results.slice(0, limit);

  await db.insert(schema.auditLogs).values({
    actorTelegramUserId: c.get("adminTelegramUserId"),
    actionKey: "admin.orders.search_user",
    resourceType: "orders",
    result: "success",
    description: "Admin searched orders by Telegram user",
    metadata: JSON.stringify({
      resultCount: orders.length,
      offset,
      hasMore,
    }),
  });

  return c.json({
    success: true,
    orders,
    hasMore,
    nextOffset: hasMore ? offset + orders.length : null,
  });
});

// جزئیات کامل سفارش، اقلام، پرداخت‌ها و تاریخچه وضعیت
admin.get("/orders/:orderId", async (c) => {
  const orderId = c.req.param("orderId");
  const db = createDb(c.env.DB);

  const order = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.id, orderId))
    .limit(1)
    .get();

  if (!order) {
    return c.json(
      {
        success: false,
        message: "Order not found",
      },
      404,
    );
  }

  const [items, payments, statusHistory] = await Promise.all([
    db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, orderId))
      .all(),

    db
      .select({
        id: schema.payments.id,
        paymentMethod: schema.payments.paymentMethod,
        status: schema.payments.status,
        amount: schema.payments.amount,
        currencyCode: schema.payments.currencyCode,
        externalReference: schema.payments.externalReference,
        createdAt: schema.payments.createdAt,
        paidAt: schema.payments.paidAt,
      })
      .from(schema.payments)
      .where(eq(schema.payments.orderId, orderId))
      .all(),

    db
      .select()
      .from(schema.orderStatusHistory)
      .where(eq(schema.orderStatusHistory.orderId, orderId))
      .orderBy(desc(schema.orderStatusHistory.createdAt))
      .all(),
  ]);

  return c.json({
    success: true,
    order,
    items,
    payments,
    statusHistory,
  });
});

export default admin;
