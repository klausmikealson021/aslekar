
import { Hono } from "hono";
import { createDb } from "./db/index.js";
import type { D1Database } from "@cloudflare/workers-types";

type Bindings = {
  DB: D1Database;

  APP_ENV: "development" | "production";
  APP_NAME: string;
  OWNER_TELEGRAM_ID: string;

  JWT_SECRET: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Health Check
app.get("/health", (c) => {
  return c.json({
    success: true,
    service: c.env.APP_NAME,
    environment: c.env.APP_ENV,
    status: "online"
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
      status: "online"
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return c.json({
      success: false,
      database: "disconnected",
      status: "error"
    }, 500);
  }
});

export default app;

export type App = typeof app;
