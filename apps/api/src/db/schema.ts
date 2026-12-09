import { sql } from "drizzle-orm";

import {
  sqliteTable,
  text,
  integer,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/sqlite-core";

export const telegramAccounts = sqliteTable("telegram_accounts", {
  telegramUserId: text("telegram_user_id").primaryKey(),

  displayName: text("display_name"),

  username: text("username"),

  accountType: text("account_type", {
    enum: ["owner", "operational", "admin"],
  }).notNull(),

  connectionType: text("connection_type", {
    enum: ["mtproto", "bot_api", "both"],
  }),

  status: text("status", {
    enum: ["active", "inactive", "needs_reauth", "blocked"],
  })
    .notNull()
    .default("active"),

  description: text("description"),

  createdAt: integer("created_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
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
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

export const telegramSessions = sqliteTable("telegram_sessions", {
  id: text("id").primaryKey(),

  telegramUserId: text("telegram_user_id")
    .notNull()
    .references(() => telegramAccounts.telegramUserId),

  sessionName: text("session_name").notNull(),

  connectionType: text("connection_type", {
    enum: ["mtproto", "bot_api"],
  }).notNull(),

  secretReference: text("secret_reference"),

  status: text("status", {
    enum: ["active", "inactive", "needs_reauth", "revoked"],
  })
    .notNull()
    .default("inactive"),

  lastCheckedAt: integer("last_checked_at", {
    mode: "timestamp_ms",
  }),

  createdAt: integer("created_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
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
      mode: "boolean",
    })
      .notNull()
      .default(true),

    description: text("description"),

    grantedBy: text("granted_by").references(
      () => telegramAccounts.telegramUserId,
    ),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
);

export const auditLogs = sqliteTable("audit_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  actorTelegramUserId: text("actor_telegram_user_id").references(
    () => telegramAccounts.telegramUserId,
  ),

  actionKey: text("action_key").notNull(),

  resourceType: text("resource_type").notNull(),

  resourceId: text("resource_id"),

  result: text("result", {
    enum: ["success", "failure", "denied"],
  }).notNull(),

  description: text("description"),

  oldValue: text("old_value"),

  newValue: text("new_value"),

  metadata: text("metadata"),

  createdAt: integer("created_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
});

// ==========================================
// NORMAL TELEGRAM STAR GIFTS
// ==========================================

// 1. هویت ثابت مدل‌های اصلی گیفت
export const giftModels = sqliteTable(
  "gift_models",
  {
    id: text("id").primaryKey(),

    telegramGiftId: text("telegram_gift_id").notNull(),

    slug: text("slug").notNull(),

    title: text("title"),

    emoji: text("emoji").notNull(),

    displayOrder: integer("display_order").notNull(),

    isActive: integer("is_active", {
      mode: "boolean",
    })
      .notNull()
      .default(true),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("gift_models_telegram_gift_id_unique").on(table.telegramGiftId),

    uniqueIndex("gift_models_slug_unique").on(table.slug),
  ],
);

// 2. آخرین وضعیت هر گیفت
export const giftCurrentState = sqliteTable("gift_current_state", {
  giftModelId: text("gift_model_id")
    .primaryKey()
    .references(() => giftModels.id),

  currentVersionId: text("current_version_id"),

  purchaseStars: integer("purchase_stars"),

  convertStars: integer("convert_stars"),

  isLimited: integer("is_limited", {
    mode: "boolean",
  }),

  isSoldOut: integer("is_sold_out", {
    mode: "boolean",
  }),

  isPremiumOnly: integer("is_premium_only", {
    mode: "boolean",
  }),

  availability: text("availability"),

  perUserAvailability: text("per_user_availability"),

  soldOutInfo: text("sold_out_info"),

  upgradeStars: integer("upgrade_stars"),

  upgradeVariants: text("upgrade_variants"),

  lockedUntil: integer("locked_until", {
    mode: "timestamp_ms",
  }),

  resaleFloorPrice: integer("resale_floor_price"),

  hasPeerColor: integer("has_peer_color", {
    mode: "boolean",
  }),

  stickerSourceType: text("sticker_source_type"),

  stickerMimeType: text("sticker_mime_type"),

  stickerEmoji: text("sticker_emoji"),

  stickerWidth: integer("sticker_width"),

  stickerHeight: integer("sticker_height"),

  stickerFileName: text("sticker_file_name"),

  stickerIsValid: integer("sticker_is_valid", {
    mode: "boolean",
  }),

  rawData: text("raw_data"),

  firstSeenAt: integer("first_seen_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  lastSeenAt: integer("last_seen_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
});

// 3. تاریخچه نسخه‌ها و تغییرات گیفت
export const giftVersions = sqliteTable(
  "gift_versions",
  {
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
        "combined",
      ],
    }).notNull(),

    changedFields: text("changed_fields"),

    title: text("title"),

    purchaseStars: integer("purchase_stars"),

    convertStars: integer("convert_stars"),

    isLimited: integer("is_limited", {
      mode: "boolean",
    }),

    isSoldOut: integer("is_sold_out", {
      mode: "boolean",
    }),

    isPremiumOnly: integer("is_premium_only", {
      mode: "boolean",
    }),

    stickerSourceType: text("sticker_source_type"),

    stickerMimeType: text("sticker_mime_type"),

    stickerEmoji: text("sticker_emoji"),

    stickerWidth: integer("sticker_width"),

    stickerHeight: integer("sticker_height"),

    snapshot: text("snapshot").notNull(),

    sourcePayload: text("source_payload"),

    detectedAt: integer("detected_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("gift_versions_model_version_unique").on(
      table.giftModelId,
      table.versionNumber,
    ),
  ],
);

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
    enum: ["animation", "image", "thumbnail", "video"],
  }).notNull(),

  sourceType: text("source_type", {
    enum: ["static", "animated", "video"],
  }).notNull(),

  mimeType: text("mime_type"),

  storageProvider: text("storage_provider", {
    enum: ["r2", "local", "external"],
  }).notNull(),

  storageKey: text("storage_key").notNull(),

  fileName: text("file_name"),

  fileSize: integer("file_size"),

  sha256: text("sha256"),

  telegramFileId: text("telegram_file_id"),

  width: integer("width"),

  height: integer("height"),

  createdAt: integer("created_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
});

// 5. گزارش هر بار دریافت اطلاعات از تلگرام
export const giftSyncLogs = sqliteTable("gift_sync_logs", {
  id: text("id").primaryKey(),

  status: text("status", {
    enum: ["running", "success", "partial", "failed"],
  }).notNull(),

  totalFetched: integer("total_fetched").notNull().default(0),

  totalCreated: integer("total_created").notNull().default(0),

  totalUpdated: integer("total_updated").notNull().default(0),

  totalUnchanged: integer("total_unchanged").notNull().default(0),

  totalFailed: integer("total_failed").notNull().default(0),

  errorMessage: text("error_message"),

  metadata: text("metadata"),

  startedAt: integer("started_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  finishedAt: integer("finished_at", {
    mode: "timestamp_ms",
  }),
});

// ==========================================
// TELEGRAM MINI APP USERS
// ==========================================

// 1. اطلاعات اصلی کاربران Mini App
export const telegramMiniappUsers = sqliteTable(
  "telegram_miniapp_users",
  {
    telegramUserId: text("telegram_user_id").primaryKey(),

    publicId: text("public_id"),

    firstName: text("first_name"),
    lastName: text("last_name"),
    username: text("username"),
    languageCode: text("language_code"),
    photoUrl: text("photo_url"),
    profileHeaderImage: text("profile_header_image"),

    isBot: integer("is_bot", { mode: "boolean" }),
    isPremium: integer("is_premium", { mode: "boolean" }),

    addedToAttachmentMenu: integer("added_to_attachment_menu", {
      mode: "boolean",
    }),

    allowsWriteToPm: integer("allows_write_to_pm", { mode: "boolean" }),

    // Telegram Bot subscriber tracking
    botChatId: text("bot_chat_id"),

    botStartedAt: integer("bot_started_at", {
      mode: "timestamp_ms",
    }),

    botLastSeenAt: integer("bot_last_seen_at", {
      mode: "timestamp_ms",
    }),

    botLastMessageAt: integer("bot_last_message_at", {
      mode: "timestamp_ms",
    }),

    botBlockedAt: integer("bot_blocked_at", {
      mode: "timestamp_ms",
    }),

    botStatus: text("bot_status", {
      enum: ["not_started", "active", "blocked"],
    })
      .notNull()
      .default("not_started"),

    firstSeenAt: integer("first_seen_at", {
      mode: "timestamp_ms",
    }).notNull(),

    lastSeenAt: integer("last_seen_at", {
      mode: "timestamp_ms",
    }).notNull(),

    profileUpdatedAt: integer("profile_updated_at", {
      mode: "timestamp_ms",
    }),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    }).notNull(),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    }).notNull(),
  },
  (table) => [
    uniqueIndex("telegram_miniapp_users_public_id_unique").on(table.publicId),

    index("telegram_miniapp_users_username_lower_idx").on(
      sql`lower(${table.username})`,
    ),

    index("telegram_miniapp_users_bot_status_idx").on(table.botStatus),

    index("telegram_miniapp_users_bot_started_at_idx").on(table.botStartedAt),
  ],
);

// 2. اطلاعات هر بار ورود و محیط اجرای Mini App

export const telegramMiniappSessions = sqliteTable(
  "telegram_miniapp_sessions",
  {
    id: text("id").primaryKey(),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    // اطلاعات احراز هویت
    authDate: integer("auth_date"),
    canSendAfter: integer("can_send_after"),
    queryId: text("query_id"),
    chatJoinRequestQueryId: text("chat_join_request_query_id"),
    startParam: text("start_param"),

    // امنیت و مدیریت نشست
    tokenHash: text("token_hash"),

    expiresAt: integer("expires_at", {
      mode: "timestamp_ms",
    }),

    lastActivityAt: integer("last_activity_at", {
      mode: "timestamp_ms",
    }),

    revokedAt: integer("revoked_at", {
      mode: "timestamp_ms",
    }),

    // اطلاعات محیط و چت
    launchChatType: text("launch_chat_type"),
    chatInstance: text("chat_instance"),

    chatId: text("chat_id"),
    chatType: text("chat_type"),
    chatTitle: text("chat_title"),
    chatUsername: text("chat_username"),
    chatPhotoUrl: text("chat_photo_url"),

    // اطلاعات Receiver
    receiverId: text("receiver_id"),
    receiverFirstName: text("receiver_first_name"),
    receiverLastName: text("receiver_last_name"),
    receiverUsername: text("receiver_username"),
    receiverLanguageCode: text("receiver_language_code"),

    receiverIsBot: integer("receiver_is_bot", {
      mode: "boolean",
    }),

    receiverIsPremium: integer("receiver_is_premium", {
      mode: "boolean",
    }),

    receiverPhotoUrl: text("receiver_photo_url"),

    // اطلاعات محیط اجرای تلگرام
    platform: text("platform"),
    telegramVersion: text("telegram_version"),
    miniAppVersion: text("miniapp_version"),
    colorScheme: text("color_scheme"),

    // اطلاعات تکمیلی محیط اجرا به صورت JSON
    themeParams: text("theme_params"),
    viewportData: text("viewport_data"),
    safeAreaData: text("safe_area_data"),
    deviceCapabilities: text("device_capabilities"),
    launchContext: text("launch_context"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    }).notNull(),
  },
  (table) => [
    index("telegram_miniapp_sessions_user_idx").on(table.telegramUserId),

    index("telegram_miniapp_sessions_auth_date_idx").on(table.authDate),

    uniqueIndex("telegram_miniapp_sessions_token_hash_unique").on(
      table.tokenHash,
    ),

    index("telegram_miniapp_sessions_expires_at_idx").on(table.expiresAt),

    index("telegram_miniapp_sessions_last_activity_idx").on(
      table.lastActivityAt,
    ),

    index("telegram_miniapp_sessions_revoked_at_idx").on(table.revokedAt),
  ],
);

// 3. اطلاعات تکمیلی، مجوزها و داده‌های قابل توسعه
export const telegramMiniappUserData = sqliteTable(
  "telegram_miniapp_user_data",
  {
    id: text("id").primaryKey(),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    dataKey: text("data_key").notNull(),
    dataCategory: text("data_category").notNull(),

    // string, number, boolean, object, array
    dataType: text("data_type").notNull(),

    // مقدار داده به صورت JSON
    dataValue: text("data_value").notNull(),

    // منبع دریافت داده
    source: text("source").notNull(),

    // وضعیت رضایت یا مجوز کاربر
    permissionStatus: text("permission_status"),

    collectedAt: integer("collected_at", {
      mode: "timestamp_ms",
    }).notNull(),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    }).notNull(),
  },
  (table) => [
    index("telegram_miniapp_user_data_user_idx").on(table.telegramUserId),

    index("telegram_miniapp_user_data_key_idx").on(
      table.telegramUserId,
      table.dataKey,
    ),
  ],
);

/* ==========================================
   ORIGINAL NET — CURRENCIES
========================================== */

// 14. فهرست ارزهای قابل پشتیبانی
export const currencies = sqliteTable("currencies", {
  code: text("code").primaryKey(),

  name: text("name").notNull(),

  symbol: text("symbol"),

  // تعداد رقم اعشار ارزها
  // USD: 2 | USDT: 4 | GRAM: 4 | TMN: 0 | XTR: 0
  decimalPlaces: integer("decimal_places").notNull(),

  isActive: integer("is_active", {
    mode: "boolean",
  })
    .notNull()
    .default(true),

  createdAt: integer("created_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
});

/* ==========================================
   ORIGINAL NET — EXCHANGE RATE SOURCES
========================================== */

// 15. منابع دریافت نرخ ارز
export const exchangeRateSources = sqliteTable(
  "exchange_rate_sources",
  {
    id: text("id").primaryKey(),

    sourceKey: text("source_key").notNull().unique(),

    name: text("name").notNull(),

    sourceType: text("source_type", {
      enum: ["api", "manual"],
    }).notNull(),

    priority: integer("priority").notNull().default(100),

    isActive: integer("is_active", {
      mode: "boolean",
    })
      .notNull()
      .default(true),

    description: text("description"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("exchange_rate_sources_active_idx").on(
      table.isActive,
      table.priority,
    ),
  ],
);

/* ==========================================
   ORIGINAL NET — EXCHANGE RATES
========================================== */

// 16. تاریخچه نرخ تبدیل ارزها

export const exchangeRates = sqliteTable(
  "exchange_rates",
  {
    id: text("id").primaryKey(),

    baseCurrencyCode: text("base_currency_code")
      .notNull()
      .references(() => currencies.code),

    quoteCurrencyCode: text("quote_currency_code")
      .notNull()
      .references(() => currencies.code),

    // نوع نرخ از دید کسب‌وکار Original Net
    rateSide: text("rate_side", {
      enum: ["buy", "sell", "reference"],
    })
      .notNull()
      .default("reference"),

    // نرخ واقعی = rateValue / rateScale
    rateValue: integer("rate_value").notNull(),

    rateScale: integer("rate_scale").notNull().default(1000000000),

    sourceId: text("source_id")
      .notNull()
      .references(() => exchangeRateSources.id),

    isManual: integer("is_manual", {
      mode: "boolean",
    })
      .notNull()
      .default(false),

    isSelected: integer("is_selected", {
      mode: "boolean",
    })
      .notNull()
      .default(false),

    // زمان دریافت نرخ یا ثبت نرخ دستی
    fetchedAt: integer("fetched_at", {
      mode: "timestamp_ms",
    }).notNull(),

    // زمان ثبت رکورد
    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    // زمان پایان اعتبار نرخ؛ NULL یعنی بدون انقضای مشخص
    expiresAt: integer("expires_at", {
      mode: "timestamp_ms",
    }),
    // اطلاعات تکمیلی نرخ و منبع دریافت آن
    metadata: text("metadata"),
  },
  (table) => [
    index("exchange_rates_pair_date_idx").on(
      table.baseCurrencyCode,
      table.quoteCurrencyCode,
      table.fetchedAt,
    ),

    // برای هر جفت ارز و نوع نرخ فقط یک انتخاب فعال مجاز است
    uniqueIndex("exchange_rates_one_selected_per_side_unique")
      .on(table.baseCurrencyCode, table.quoteCurrencyCode, table.rateSide)
      .where(sql`${table.isSelected} = 1`),
  ],
);

/* ==========================================
   ORIGINAL NET — EXCHANGE RATE UPDATE LOGS
========================================== */

// 17. گزارش اجرای دریافت نرخ ارز
export const exchangeRateUpdateLogs = sqliteTable(
  "exchange_rate_update_logs",
  {
    id: text("id").primaryKey(),

    status: text("status", {
      enum: ["running", "success", "partial", "failed"],
    }).notNull(),

    attemptCount: integer("attempt_count").notNull().default(0),

    totalSources: integer("total_sources").notNull().default(0),

    successfulSources: integer("successful_sources").notNull().default(0),

    failedSources: integer("failed_sources").notNull().default(0),

    totalRatesUpdated: integer("total_rates_updated").notNull().default(0),

    errorMessage: text("error_message"),

    metadata: text("metadata"),

    startedAt: integer("started_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    finishedAt: integer("finished_at", {
      mode: "timestamp_ms",
    }),
  },
  (table) => [
    index("exchange_rate_update_logs_date_idx").on(table.startedAt),

    index("exchange_rate_update_logs_status_idx").on(table.status),
  ],
);

/* ==========================================
   ORIGINAL NET — WALLET SYSTEM
========================================== */

// 18. کیف پول هر کاربر
export const wallets = sqliteTable(
  "wallets",
  {
    id: text("id").primaryKey(),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    currency: text("currency")
      .notNull()
      .references(() => currencies.code),

    // موجودی‌ها با کوچک‌ترین واحد قابل ذخیره ارز
    giftBalance: integer("gift_balance").notNull().default(0),

    refundBalance: integer("refund_balance").notNull().default(0),

    purchasedBalance: integer("purchased_balance").notNull().default(0),

    status: text("status", {
      enum: ["active", "frozen", "closed"],
    })
      .notNull()
      .default("active"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("wallets_user_currency_unique").on(
      table.telegramUserId,
      table.currency,
    ),

    index("wallets_user_idx").on(table.telegramUserId),
  ],
);

// 19. دفتر تراکنش‌های کیف پول
export const walletTransactions = sqliteTable(
  "wallet_transactions",
  {
    id: text("id").primaryKey(),

    walletId: text("wallet_id")
      .notNull()
      .references(() => wallets.id),

    orderId: text("order_id").references(() => orders.id),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    balanceType: text("balance_type", {
      enum: ["gift", "refund", "purchased"],
    }).notNull(),

    // مثبت = افزایش موجودی، منفی = کاهش موجودی
    amount: integer("amount").notNull(),

    sourceType: text("source_type", {
      enum: [
        "admin_gift",
        "coupon",
        "order_payment",
        "order_refund",
        "expiration",
        "adjustment",
        "reversal",
      ],
    }).notNull(),

    sourceId: text("source_id"),

    description: text("description"),

    // جلوگیری از اجرای تکراری عملیات
    idempotencyKey: text("idempotency_key").notNull(),

    actorTelegramUserId: text("actor_telegram_user_id").references(
      () => telegramAccounts.telegramUserId,
    ),

    metadata: text("metadata"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("wallet_transactions_idempotency_unique").on(
      table.idempotencyKey,
    ),

    index("wallet_transactions_wallet_date_idx").on(
      table.walletId,
      table.createdAt,
    ),

    index("wallet_transactions_user_date_idx").on(
      table.telegramUserId,
      table.createdAt,
    ),

    index("wallet_transactions_order_idx").on(table.orderId),

    index("wallet_transactions_source_idx").on(
      table.sourceType,
      table.sourceId,
    ),
  ],
);

// 20. اعتبارهای دریافتی و امکان انقضای آن‌ها
export const walletCreditLots = sqliteTable(
  "wallet_credit_lots",
  {
    id: text("id").primaryKey(),

    walletId: text("wallet_id")
      .notNull()
      .references(() => wallets.id),

    creditTransactionId: text("credit_transaction_id")
      .notNull()
      .references(() => walletTransactions.id),

    balanceType: text("balance_type", {
      enum: ["gift", "refund", "purchased"],
    }).notNull(),

    originalAmount: integer("original_amount").notNull(),

    remainingAmount: integer("remaining_amount").notNull(),

    expiresAt: integer("expires_at", {
      mode: "timestamp_ms",
    }),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("wallet_credit_lots_transaction_unique").on(
      table.creditTransactionId,
    ),

    index("wallet_credit_lots_wallet_idx").on(table.walletId),

    index("wallet_credit_lots_expiration_idx").on(table.expiresAt),
  ],
);

// 21. ارتباط اعتبار مصرف‌شده با منبع اصلی آن
export const walletTransactionAllocations = sqliteTable(
  "wallet_transaction_allocations",
  {
    id: text("id").primaryKey(),

    debitTransactionId: text("debit_transaction_id")
      .notNull()
      .references(() => walletTransactions.id),

    creditLotId: text("credit_lot_id")
      .notNull()
      .references(() => walletCreditLots.id),

    amount: integer("amount").notNull(),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("wallet_allocations_debit_idx").on(table.debitTransactionId),

    index("wallet_allocations_credit_lot_idx").on(table.creditLotId),
  ],
);

/* ==========================================
   ORIGINAL NET — PREMIUM PRICING
========================================== */

// 22. قیمت‌گذاری تلگرام پریمیوم
export const premiumPricing = sqliteTable(
  "premium_pricing",
  {
    id: text("id").primaryKey(),

    durationMonths: integer("duration_months").notNull(),

    currencyCode: text("currency_code")
      .notNull()
      .references(() => currencies.code)
      .default("USD"),

    // مقادیر بر اساس کوچک‌ترین واحد ارز
    purchasePrice: integer("purchase_price").notNull(),

    profitAmount: integer("profit_amount").notNull(),

    isActive: integer("is_active", {
      mode: "boolean",
    })
      .notNull()
      .default(true),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("premium_duration_unique").on(table.durationMonths)],
);

/* ==========================================
   ORIGINAL NET — TELEGRAM STARS PRICING
========================================== */

// 23. قیمت‌گذاری تلگرام استارز

/* ==========================================
   ORIGINAL NET — TELEGRAM STARS PRICING
========================================== */

// تنظیمات اصلی موتور قیمت‌گذاری Stars
export const telegramStarsPricing = sqliteTable("telegram_stars_pricing", {
  id: text("id").primaryKey(),

  // ارز مبنای هزینه تأمین
  currencyCode: text("currency_code")
    .notNull()
    .references(() => currencies.code)
    .default("USDT"),

  // هزینه خرید هر 100 استارز با مقیاس 10000
  // مثال: 1.50 USDT = 15000
  pricingUnit: integer("pricing_unit").notNull().default(100),

  purchasePrice: integer("purchase_price").notNull(),

  // هزینه ثابت هر سفارش به تومان
  fixedOrderFee: integer("fixed_order_fee").notNull().default(20000),

  fixedOrderFeeCurrencyCode: text("fixed_order_fee_currency_code")
    .notNull()
    .references(() => currencies.code)
    .default("TMN"),

  minQuantity: integer("min_quantity").notNull().default(100),

  maxQuantity: integer("max_quantity").notNull().default(10000000),

  roundingMode: text("rounding_mode", {
    enum: ["ceil", "nearest", "floor"],
  })
    .notNull()
    .default("ceil"),

  isActive: integer("is_active", {
    mode: "boolean",
  })
    .notNull()
    .default(true),

  createdAt: integer("created_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),

  updatedAt: integer("updated_at", {
    mode: "timestamp_ms",
  })
    .notNull()
    .$defaultFn(() => new Date()),
});

// بازه‌های سود قابل تنظیم برای تعدادهای مختلف Stars
export const telegramStarsPricingTiers = sqliteTable(
  "telegram_stars_pricing_tiers",
  {
    id: text("id").primaryKey(),

    minQuantity: integer("min_quantity").notNull(),

    maxQuantity: integer("max_quantity").notNull(),

    // درصد سود با مقیاس 100
    // مثال: 12 درصد = 1200
    profitPercent: integer("profit_percent").notNull(),

    isActive: integer("is_active", {
      mode: "boolean",
    })
      .notNull()
      .default(true),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => ({
    minQuantityUnique: uniqueIndex(
      "telegram_stars_pricing_tiers_min_quantity_unique",
    ).on(table.minQuantity),
  }),
);

/* ==========================================
   ORIGINAL NET — ORDINARY GIFT PRICING
========================================== */

// 24. سود فروش گیفت‌های معمولی
export const ordinaryGiftPricing = sqliteTable(
  "ordinary_gift_pricing",
  {
    id: text("id").primaryKey(),

    giftModelId: text("gift_model_id")
      .notNull()
      .references(() => giftModels.id),

    // سود Original Net بر اساس XTR
    profitStars: integer("profit_stars").notNull(),

    isActive: integer("is_active", {
      mode: "boolean",
    })
      .notNull()
      .default(true),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("ordinary_gift_pricing_model_unique").on(table.giftModelId),

    index("ordinary_gift_pricing_active_idx").on(table.isActive),
  ],
);

/* ==========================================
   ORIGINAL NET — PRICING ENGINE
========================================== */

// 25. گزارش اجرای موتور محاسبه قیمت
export const pricingRuns = sqliteTable(
  "pricing_runs",
  {
    id: text("id").primaryKey(),

    status: text("status", {
      enum: ["running", "success", "partial", "failed"],
    }).notNull(),

    triggerType: text("trigger_type", {
      enum: ["scheduled", "manual", "admin"],
    }).notNull(),

    totalProducts: integer("total_products").notNull().default(0),

    totalCalculated: integer("total_calculated").notNull().default(0),

    totalFailed: integer("total_failed").notNull().default(0),

    errorMessage: text("error_message"),

    metadata: text("metadata"),

    startedAt: integer("started_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    finishedAt: integer("finished_at", {
      mode: "timestamp_ms",
    }),
  },
  (table) => [
    index("pricing_runs_date_idx").on(table.startedAt),

    index("pricing_runs_status_idx").on(table.status),
  ],
);

// 26. گزارش جزئیات عملیات موتور قیمت‌گذاری
export const pricingRunLogs = sqliteTable(
  "pricing_run_logs",
  {
    id: text("id").primaryKey(),

    pricingRunId: text("pricing_run_id")
      .notNull()
      .references(() => pricingRuns.id),

    level: text("level", {
      enum: ["info", "warning", "error"],
    }).notNull(),

    productType: text("product_type"),

    productRefId: text("product_ref_id"),

    message: text("message").notNull(),

    metadata: text("metadata"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("pricing_run_logs_run_idx").on(table.pricingRunId),

    index("pricing_run_logs_product_idx").on(
      table.productType,
      table.productRefId,
    ),
  ],
);

// 27. قیمت محاسبه‌شده و قابل نمایش فعلی هر محصول
export const productPriceQuotes = sqliteTable(
  "product_price_quotes",
  {
    id: text("id").primaryKey(),

    productType: text("product_type", {
      enum: ["premium", "telegram_stars", "ordinary_gift"],
    }).notNull(),

    // شناسه محصول یا گیفت
    productRefId: text("product_ref_id").notNull(),

    // مانند 3_months، 6_months، 100_stars یا gift_id
    variantKey: text("variant_key").notNull(),

    baseCurrencyCode: text("base_currency_code")
      .notNull()
      .references(() => currencies.code),

    quoteCurrencyCode: text("quote_currency_code")
      .notNull()
      .references(() => currencies.code),

    basePurchaseAmount: integer("base_purchase_amount").notNull(),

    baseProfitAmount: integer("base_profit_amount").notNull(),

    baseSellAmount: integer("base_sell_amount").notNull(),

    quotePurchaseAmount: integer("quote_purchase_amount").notNull(),

    quoteProfitAmount: integer("quote_profit_amount").notNull(),

    quoteSellAmount: integer("quote_sell_amount").notNull(),

    exchangeRateId: text("exchange_rate_id").references(() => exchangeRates.id),

    pricingRunId: text("pricing_run_id").references(() => pricingRuns.id),

    status: text("status", {
      enum: ["valid", "stale", "unavailable"],
    })
      .notNull()
      .default("valid"),

    calculatedAt: integer("calculated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    validUntil: integer("valid_until", {
      mode: "timestamp_ms",
    }),
  },
  (table) => [
    uniqueIndex("product_price_quotes_unique").on(
      table.productType,
      table.productRefId,
      table.variantKey,
      table.quoteCurrencyCode,
    ),

    index("product_price_quotes_status_idx").on(table.status),

    index("product_price_quotes_product_idx").on(
      table.productType,
      table.productRefId,
    ),
  ],
);

// 28. تاریخچه قیمت‌های محاسبه‌شده
export const productPriceHistory = sqliteTable(
  "product_price_history",
  {
    id: text("id").primaryKey(),

    productType: text("product_type", {
      enum: ["premium", "telegram_stars", "ordinary_gift"],
    }).notNull(),

    productRefId: text("product_ref_id").notNull(),

    variantKey: text("variant_key").notNull(),

    baseCurrencyCode: text("base_currency_code")
      .notNull()
      .references(() => currencies.code),

    quoteCurrencyCode: text("quote_currency_code")
      .notNull()
      .references(() => currencies.code),

    basePurchaseAmount: integer("base_purchase_amount").notNull(),

    baseProfitAmount: integer("base_profit_amount").notNull(),

    baseSellAmount: integer("base_sell_amount").notNull(),

    quotePurchaseAmount: integer("quote_purchase_amount").notNull(),

    quoteProfitAmount: integer("quote_profit_amount").notNull(),

    quoteSellAmount: integer("quote_sell_amount").notNull(),

    exchangeRateId: text("exchange_rate_id").references(() => exchangeRates.id),

    pricingRunId: text("pricing_run_id").references(() => pricingRuns.id),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("product_price_history_product_idx").on(
      table.productType,
      table.productRefId,
      table.createdAt,
    ),

    index("product_price_history_currency_idx").on(
      table.quoteCurrencyCode,
      table.createdAt,
    ),
  ],
);

/* ==========================================
   ORIGINAL NET — ORDERS
========================================== */

// 29. سفارش‌های کاربران
export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),

    orderNumber: text("order_number").notNull().unique(),

    idempotencyKey: text("idempotency_key"),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    status: text("status", {
      enum: [
        "pending_payment",
        "paid",
        "preparing",
        "processing",
        "completed",
        "cancelled",
        "expired",
        "failed",
        "partially_refunded",
        "refunded",
      ],
    })
      .notNull()
      .default("pending_payment"),

    currencyCode: text("currency_code")
      .notNull()
      .references(() => currencies.code),

    subtotal: integer("subtotal").notNull(),

    discountAmount: integer("discount_amount").notNull().default(0),

    totalAmount: integer("total_amount").notNull(),

    paidAmount: integer("paid_amount").notNull().default(0),

    refundedAmount: integer("refunded_amount").notNull().default(0),

    customerNote: text("customer_note"),

    adminNote: text("admin_note"),

    expiresAt: integer("expires_at", {
      mode: "timestamp_ms",
    }),

    paidAt: integer("paid_at", {
      mode: "timestamp_ms",
    }),

    completedAt: integer("completed_at", {
      mode: "timestamp_ms",
    }),

    cancelledAt: integer("cancelled_at", {
      mode: "timestamp_ms",
    }),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("orders_user_date_idx").on(table.telegramUserId, table.createdAt),

    index("orders_status_date_idx").on(table.status, table.createdAt),

    index("orders_number_idx").on(table.orderNumber),

    uniqueIndex("orders_idempotency_key_unique").on(table.idempotencyKey),
  ],
);

// 30. اقلام هر سفارش با ذخیره تصویر لحظه خرید
export const orderItems = sqliteTable(
  "order_items",
  {
    id: text("id").primaryKey(),

    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),

    productType: text("product_type", {
      enum: ["premium", "telegram_stars", "ordinary_gift"],
    }).notNull(),

    // شناسه محصول اصلی
    productRefId: text("product_ref_id").notNull(),

    variantKey: text("variant_key"),

    productTitle: text("product_title").notNull(),

    quantity: integer("quantity").notNull(),

    currencyCode: text("currency_code")
      .notNull()
      .references(() => currencies.code),

    unitPrice: integer("unit_price").notNull(),

    totalPrice: integer("total_price").notNull(),

    // اطلاعات قیمت مبنا در زمان ثبت سفارش
    baseCurrencyCode: text("base_currency_code").references(
      () => currencies.code,
    ),

    basePurchaseAmount: integer("base_purchase_amount"),

    baseProfitAmount: integer("base_profit_amount"),

    // اطلاعات کامل محصول و قیمت در زمان سفارش
    productSnapshot: text("product_snapshot").notNull(),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("order_items_order_idx").on(table.orderId),

    index("order_items_product_idx").on(table.productType, table.productRefId),
  ],
);

// 31. تاریخچه وضعیت سفارش
export const orderStatusHistory = sqliteTable(
  "order_status_history",
  {
    id: text("id").primaryKey(),

    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),

    previousStatus: text("previous_status"),

    newStatus: text("new_status").notNull(),

    changedBy: text("changed_by").references(
      () => telegramAccounts.telegramUserId,
    ),

    description: text("description"),

    metadata: text("metadata"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("order_status_history_order_idx").on(table.orderId, table.createdAt),
  ],
);

/* ==========================================
   ORIGINAL NET — PAYMENTS
========================================== */

// 32. پرداخت‌های سفارش
export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(),

    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),

    walletTransactionId: text("wallet_transaction_id").references(
      () => walletTransactions.id,
    ),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    paymentMethod: text("payment_method", {
      enum: ["wallet", "card_to_card", "crypto", "admin_adjustment", "other"],
    }).notNull(),

    provider: text("provider"),

    status: text("status", {
      enum: [
        "pending",
        "submitted",
        "under_review",
        "confirmed",
        "rejected",
        "failed",
        "cancelled",
        "expired",
        "partially_refunded",
        "refunded",
      ],
    })
      .notNull()
      .default("pending"),

    amount: integer("amount").notNull(),

    currencyCode: text("currency_code")
      .notNull()
      .references(() => currencies.code),

    externalReference: text("external_reference"),

    proofFileKey: text("proof_file_key"),

    idempotencyKey: text("idempotency_key"),

    proofFileUniqueId: text("proof_file_unique_id"),

    proofTelegramChatId: text("proof_telegram_chat_id"),

    proofTelegramMessageId: integer("proof_telegram_message_id"),

    proofTelegramUserId: text("proof_telegram_user_id"),

    proofReceivedAt: integer("proof_received_at", {
      mode: "timestamp_ms",
    }),

    customerNote: text("customer_note"),

    adminNote: text("admin_note"),

    reviewedBy: text("reviewed_by").references(
      () => telegramAccounts.telegramUserId,
    ),

    reviewedAt: integer("reviewed_at", {
      mode: "timestamp_ms",
    }),

    paidAt: integer("paid_at", {
      mode: "timestamp_ms",
    }),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("payments_order_idx").on(table.orderId),

    uniqueIndex("payments_wallet_transaction_unique").on(
      table.walletTransactionId,
    ),

    index("payments_user_date_idx").on(table.telegramUserId, table.createdAt),

    index("payments_status_idx").on(table.status),

    index("payments_external_reference_idx").on(table.externalReference),

    uniqueIndex("payments_idempotency_key_unique").on(table.idempotencyKey),
  ],
);

// توکن‌های یک‌بارمصرف برای اتصال امن رسید به سفارش
export const orderReceiptTokens = sqliteTable(
  "order_receipt_tokens",
  {
    id: text("id").primaryKey(),

    tokenHash: text("token_hash").notNull(),

    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),

    paymentId: text("payment_id")
      .notNull()
      .references(() => payments.id),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    expiresAt: integer("expires_at", {
      mode: "timestamp_ms",
    }).notNull(),

    usedAt: integer("used_at", {
      mode: "timestamp_ms",
    }),

    revokedAt: integer("revoked_at", {
      mode: "timestamp_ms",
    }),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("order_receipt_tokens_hash_unique").on(table.tokenHash),

    index("order_receipt_tokens_order_idx").on(table.orderId),

    index("order_receipt_tokens_payment_idx").on(table.paymentId),

    index("order_receipt_tokens_user_idx").on(table.telegramUserId),

    index("order_receipt_tokens_expiry_idx").on(table.expiresAt),
  ],
);

// وضعیت پایدار انتظار دریافت تصویر رسید در ربات تلگرام
export const telegramBotPendingReceipts = sqliteTable(
  "telegram_bot_pending_receipts",
  {
    id: text("id").primaryKey(),

    receiptTokenId: text("receipt_token_id")
      .notNull()
      .references(() => orderReceiptTokens.id),

    paymentId: text("payment_id")
      .notNull()
      .references(() => payments.id),

    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    expiresAt: integer("expires_at", {
      mode: "timestamp_ms",
    }).notNull(),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    }).notNull(),
  },
  (table) => [
    uniqueIndex("telegram_bot_pending_receipts_token_unique").on(
      table.receiptTokenId,
    ),

    uniqueIndex("telegram_bot_pending_receipts_user_unique").on(
      table.telegramUserId,
    ),

    index("telegram_bot_pending_receipts_expiry_idx").on(table.expiresAt),

    index("telegram_bot_pending_receipts_payment_idx").on(table.paymentId),
  ],
);

// 33. رویدادهای پرداخت و تغییر وضعیت آن
export const paymentEvents = sqliteTable(
  "payment_events",
  {
    id: text("id").primaryKey(),

    paymentId: text("payment_id")
      .notNull()
      .references(() => payments.id),

    eventType: text("event_type").notNull(),

    previousStatus: text("previous_status"),

    newStatus: text("new_status"),

    actorTelegramUserId: text("actor_telegram_user_id").references(
      () => telegramAccounts.telegramUserId,
    ),

    description: text("description"),

    metadata: text("metadata"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("payment_events_payment_idx").on(table.paymentId, table.createdAt),
  ],
);

/* ==========================================
   ORIGINAL NET — REFUNDS
========================================== */

// 34. درخواست‌ها و عملیات بازپرداخت
export const refunds = sqliteTable(
  "refunds",
  {
    id: text("id").primaryKey(),

    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),

    paymentId: text("payment_id").references(() => payments.id),

    telegramUserId: text("telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    amount: integer("amount").notNull(),

    currencyCode: text("currency_code")
      .notNull()
      .references(() => currencies.code),

    refundMethod: text("refund_method", {
      enum: ["wallet", "original_method", "manual"],
    }).notNull(),

    status: text("status", {
      enum: [
        "requested",
        "approved",
        "rejected",
        "processing",
        "completed",
        "failed",
        "cancelled",
      ],
    })
      .notNull()
      .default("requested"),

    reason: text("reason"),

    adminNote: text("admin_note"),

    reviewedBy: text("reviewed_by").references(
      () => telegramAccounts.telegramUserId,
    ),

    reviewedAt: integer("reviewed_at", {
      mode: "timestamp_ms",
    }),

    completedAt: integer("completed_at", {
      mode: "timestamp_ms",
    }),

    // در صورت بازپرداخت به کیف پول
    walletTransactionId: text("wallet_transaction_id").references(
      () => walletTransactions.id,
    ),

    externalReference: text("external_reference"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("refunds_order_idx").on(table.orderId),

    index("refunds_payment_idx").on(table.paymentId),

    index("refunds_user_date_idx").on(table.telegramUserId, table.createdAt),

    uniqueIndex("refunds_wallet_transaction_unique").on(
      table.walletTransactionId,
    ),

    index("refunds_status_idx").on(table.status),
  ],
);

// 35. اعلان‌های ذخیره‌شده کاربران
export const userNotifications = sqliteTable(
  "user_notifications",
  {
    id: text("id").primaryKey(),

    recipientTelegramUserId: text("recipient_telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    orderId: text("order_id").references(() => orders.id),

    notificationType: text("notification_type").notNull(),

    title: text("title").notNull(),

    body: text("body").notNull(),

    payload: text("payload"),

    readAt: integer("read_at", {
      mode: "timestamp_ms",
    }),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("user_notifications_recipient_date_idx").on(
      table.recipientTelegramUserId,
      table.createdAt,
    ),

    index("user_notifications_order_idx").on(table.orderId, table.createdAt),
  ],
);

// 36. صف ارسال و تلاش مجدد اعلان‌ها
export const notificationOutbox = sqliteTable(
  "notification_outbox",
  {
    id: text("id").primaryKey(),

    userNotificationId: text("user_notification_id").references(
      () => userNotifications.id,
    ),

    recipientTelegramUserId: text("recipient_telegram_user_id")
      .notNull()
      .references(() => telegramMiniappUsers.telegramUserId),

    channel: text("channel").notNull().default("telegram"),

    dedupeKey: text("dedupe_key").notNull(),

    payload: text("payload").notNull(),

    status: text("status").notNull().default("pending"),

    attemptCount: integer("attempt_count").notNull().default(0),

    maxAttempts: integer("max_attempts").notNull().default(5),

    nextAttemptAt: integer("next_attempt_at", {
      mode: "timestamp_ms",
    }).notNull(),

    lockedAt: integer("locked_at", {
      mode: "timestamp_ms",
    }),

    sentAt: integer("sent_at", {
      mode: "timestamp_ms",
    }),

    lastError: text("last_error"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),

    updatedAt: integer("updated_at", {
      mode: "timestamp_ms",
    })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("notification_outbox_dedupe_unique").on(table.dedupeKey),

    index("notification_outbox_retry_idx").on(
      table.status,
      table.nextAttemptAt,
    ),

    index("notification_outbox_order_recipient_idx").on(
      table.recipientTelegramUserId,
      table.createdAt,
    ),
  ],
);

// 37. دفتر دائمی ثبت تغییرات موجودی Stars
export const starsLedger = sqliteTable(
  "stars_ledger",
  {
    id: text("id").primaryKey(),

    telegramUserId: text("telegram_user_id").notNull(),

    eventType: text("event_type", {
      enum: ["credit", "adjustment"],
    }).notNull(),

    starsDelta: integer("stars_delta").notNull(),

    sourceOrderId: text("source_order_id"),

    sourceOrderItemId: text("source_order_item_id"),

    idempotencyKey: text("idempotency_key").notNull(),

    metadata: text("metadata"),

    createdAt: integer("created_at", {
      mode: "timestamp_ms",
    }).notNull(),
  },
  (table) => [
    uniqueIndex("stars_ledger_idempotency_unique").on(table.idempotencyKey),

    index("stars_ledger_user_date_idx").on(
      table.telegramUserId,
      table.createdAt,
    ),
    check(
      "stars_ledger_check_1",
      sql.raw("`event_type` IN ('credit', 'adjustment')"),
    ),
    check("stars_ledger_check_2", sql.raw("`stars_delta` <> 0")),
  ],
);
