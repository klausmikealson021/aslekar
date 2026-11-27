import {
  sqliteTable,
  text,
  integer,
  uniqueIndex
} from "drizzle-orm/sqlite-core";

export const telegramAccounts = sqliteTable("telegram_accounts", {
  telegramUserId: text("telegram_user_id").primaryKey(),

  displayName: text("display_name"),

  username: text("username"),

  accountType: text("account_type", {
    enum: ["owner", "operational", "admin"]
  }).notNull(),

  connectionType: text("connection_type", {
    enum: ["mtproto", "bot_api", "both"]
  }),

  status: text("status", {
    enum: ["active", "inactive", "needs_reauth", "blocked"]
  }).notNull().default("active"),

  description: text("description"),

  createdAt: integer("created_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())
});

export const telegramAccountUsernames = sqliteTable(
  "telegram_account_usernames",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramAccounts.telegramUserId),

    username: text("username").notNull(),

    displayName: text("display_name"),

    recordedAt: integer("recorded_at", {
      mode: "timestamp_ms"
    }).notNull().$defaultFn(() => new Date())
  }
);

export const telegramSessions = sqliteTable("telegram_sessions", {
  id: text("id").primaryKey(),

  telegramUserId: text("telegram_user_id")
    .notNull()
    .references(() => telegramAccounts.telegramUserId),

  sessionName: text("session_name").notNull(),

  connectionType: text("connection_type", {
    enum: ["mtproto", "bot_api"]
  }).notNull(),

  secretReference: text("secret_reference"),

  status: text("status", {
    enum: ["active", "inactive", "needs_reauth", "revoked"]
  }).notNull().default("inactive"),

  lastCheckedAt: integer("last_checked_at", {
    mode: "timestamp_ms"
  }),

  createdAt: integer("created_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())
});

export const telegramAccountPermissions = sqliteTable(
  "telegram_account_permissions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramAccounts.telegramUserId),

    permissionKey: text("permission_key").notNull(),

    permissionName: text("permission_name").notNull(),

    isGranted: integer("is_granted", {
      mode: "boolean"
    }).notNull().default(true),

    description: text("description"),

    grantedBy: text("granted_by")
      .references(() => telegramAccounts.telegramUserId),

    createdAt: integer("created_at", {
      mode: "timestamp_ms"
    }).notNull().$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms"
    }).notNull().$defaultFn(() => new Date())
  }
);

export const auditLogs = sqliteTable("audit_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  actorTelegramUserId: text("actor_telegram_user_id")
    .references(() => telegramAccounts.telegramUserId),

  actionKey: text("action_key").notNull(),

  resourceType: text("resource_type").notNull(),

  resourceId: text("resource_id"),

  result: text("result", {
    enum: ["success", "failure", "denied"]
  }).notNull(),

  description: text("description"),

  oldValue: text("old_value"),

  newValue: text("new_value"),

  metadata: text("metadata"),

  createdAt: integer("created_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())
});

// ==========================================
// NORMAL TELEGRAM STAR GIFTS
// ==========================================

// 1. هویت ثابت مدل‌های اصلی گیفت
export const giftModels = sqliteTable("gift_models", {
  id: text("id").primaryKey(),

  telegramGiftId: text("telegram_gift_id").notNull(),

  slug: text("slug").notNull(),

  title: text("title"),

  emoji: text("emoji").notNull(),

  displayOrder: integer("display_order").notNull(),

  isActive: integer("is_active", {
    mode: "boolean"
  }).notNull().default(true),

  createdAt: integer("created_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())

}, (table) => [
  uniqueIndex("gift_models_telegram_gift_id_unique")
    .on(table.telegramGiftId),

  uniqueIndex("gift_models_slug_unique")
    .on(table.slug)
]);


// 2. آخرین وضعیت هر گیفت
export const giftCurrentState = sqliteTable("gift_current_state", {
  giftModelId: text("gift_model_id")
    .primaryKey()
    .references(() => giftModels.id),

  currentVersionId: text("current_version_id"),

  purchaseStars: integer("purchase_stars"),

  convertStars: integer("convert_stars"),

  isLimited: integer("is_limited", {
    mode: "boolean"
  }),

  isSoldOut: integer("is_sold_out", {
    mode: "boolean"
  }),

  isPremiumOnly: integer("is_premium_only", {
    mode: "boolean"
  }),

  availability: text("availability"),

  perUserAvailability: text("per_user_availability"),

  soldOutInfo: text("sold_out_info"),

  upgradeStars: integer("upgrade_stars"),

  upgradeVariants: text("upgrade_variants"),

  lockedUntil: integer("locked_until", {
    mode: "timestamp_ms"
  }),

  resaleFloorPrice: integer("resale_floor_price"),

  hasPeerColor: integer("has_peer_color", {
    mode: "boolean"
  }),

  stickerSourceType: text("sticker_source_type"),

  stickerMimeType: text("sticker_mime_type"),

  stickerEmoji: text("sticker_emoji"),

  stickerWidth: integer("sticker_width"),

  stickerHeight: integer("sticker_height"),

  stickerFileName: text("sticker_file_name"),

  stickerIsValid: integer("sticker_is_valid", {
    mode: "boolean"
  }),

  rawData: text("raw_data"),

  firstSeenAt: integer("first_seen_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

  lastSeenAt: integer("last_seen_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())
});


// 3. تاریخچه نسخه‌ها و تغییرات گیفت
export const giftVersions = sqliteTable("gift_versions", {
  id: text("id").primaryKey(),

  giftModelId: text("gift_model_id")
    .notNull()
    .references(() => giftModels.id),

  versionNumber: integer("version_number").notNull(),

  previousVersionId: text("previous_version_id"),

  changeType: text("change_type", {
    enum: [
      "initial",
      "price",
      "appearance",
      "metadata",
      "availability",
      "combined"
    ]
  }).notNull(),

  changedFields: text("changed_fields"),

  title: text("title"),

  purchaseStars: integer("purchase_stars"),

  convertStars: integer("convert_stars"),

  isLimited: integer("is_limited", {
    mode: "boolean"
  }),

  isSoldOut: integer("is_sold_out", {
    mode: "boolean"
  }),

  isPremiumOnly: integer("is_premium_only", {
    mode: "boolean"
  }),

  stickerSourceType: text("sticker_source_type"),

  stickerMimeType: text("sticker_mime_type"),

  stickerEmoji: text("sticker_emoji"),

  stickerWidth: integer("sticker_width"),

  stickerHeight: integer("sticker_height"),

  snapshot: text("snapshot").notNull(),

  sourcePayload: text("source_payload"),

  detectedAt: integer("detected_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

    createdAt: integer("created_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())

}, (table) => [
  uniqueIndex("gift_versions_model_version_unique")
    .on(table.giftModelId, table.versionNumber)
]);


// 4. فایل‌های انیمیشن و تصاویر گیفت‌ها
export const giftAssets = sqliteTable("gift_assets", {
  id: text("id").primaryKey(),

  giftModelId: text("gift_model_id")
    .notNull()
    .references(() => giftModels.id),

  giftVersionId: text("gift_version_id")
    .notNull()
    .references(() => giftVersions.id),

  assetType: text("asset_type", {
    enum: ["animation", "image", "thumbnail", "video"]
  }).notNull(),

  sourceType: text("source_type", {
    enum: ["static", "animated", "video"]
  }).notNull(),

  mimeType: text("mime_type"),

  storageProvider: text("storage_provider", {
    enum: ["r2", "local", "external"]
  }).notNull(),

  storageKey: text("storage_key").notNull(),

  fileName: text("file_name"),

  fileSize: integer("file_size"),

  sha256: text("sha256"),

  telegramFileId: text("telegram_file_id"),

  width: integer("width"),

  height: integer("height"),

  createdAt: integer("created_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date())
});


// 5. گزارش هر بار دریافت اطلاعات از تلگرام
export const giftSyncLogs = sqliteTable("gift_sync_logs", {
  id: text("id").primaryKey(),

  status: text("status", {
    enum: ["running", "success", "partial", "failed"]
  }).notNull(),

  totalFetched: integer("total_fetched").notNull().default(0),

  totalCreated: integer("total_created").notNull().default(0),

  totalUpdated: integer("total_updated").notNull().default(0),

  totalUnchanged: integer("total_unchanged").notNull().default(0),

  totalFailed: integer("total_failed").notNull().default(0),

  errorMessage: text("error_message"),

  metadata: text("metadata"),

  startedAt: integer("started_at", {
    mode: "timestamp_ms"
  }).notNull().$defaultFn(() => new Date()),

  finishedAt: integer("finished_at", {
    mode: "timestamp_ms"
  })
});
