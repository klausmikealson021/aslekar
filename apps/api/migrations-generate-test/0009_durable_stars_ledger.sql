
CREATE TABLE `stars_ledger` (
  `id` text PRIMARY KEY NOT NULL,
  `telegram_user_id` text NOT NULL,
  `event_type` text NOT NULL
    CHECK (`event_type` IN ('credit', 'adjustment')),
  `stars_delta` integer NOT NULL
    CHECK (`stars_delta` <> 0),
  `source_order_id` text,
  `source_order_item_id` text,
  `idempotency_key` text NOT NULL UNIQUE,
  `metadata` text,
  `created_at` integer NOT NULL
);

--> statement-breakpoint

CREATE INDEX `stars_ledger_user_date_idx`
ON `stars_ledger` (`telegram_user_id`, `created_at`);

--> statement-breakpoint

CREATE TRIGGER `stars_ledger_prevent_update`
BEFORE UPDATE ON `stars_ledger`
BEGIN
  SELECT RAISE(ABORT, 'Stars ledger is immutable');
END;

--> statement-breakpoint

CREATE TRIGGER `stars_ledger_prevent_delete`
BEFORE DELETE ON `stars_ledger`
BEGIN
  SELECT RAISE(ABORT, 'Stars ledger cannot be deleted');
END;

--> statement-breakpoint

INSERT OR IGNORE INTO `stars_ledger` (
  `id`,
  `telegram_user_id`,
  `event_type`,
  `stars_delta`,
  `source_order_id`,
  `source_order_item_id`,
  `idempotency_key`,
  `metadata`,
  `created_at`
)
SELECT
  lower(hex(randomblob(16))),
  o.telegram_user_id,
  'credit',
  oi.quantity,
  o.id,
  oi.id,
  'order-item:' || oi.id || ':stars-credit',
  '{"source":"migration_backfill"}',
  COALESCE(o.completed_at, o.updated_at)
FROM `orders` o
INNER JOIN `order_items` oi ON oi.order_id = o.id
WHERE o.status = 'completed'
  AND oi.product_type = 'telegram_stars'
  AND oi.quantity > 0;

--> statement-breakpoint

CREATE TRIGGER `stars_ledger_record_completed_orders`
AFTER UPDATE OF `status` ON `orders`
FOR EACH ROW
WHEN NEW.status = 'completed'
  AND OLD.status <> 'completed'
BEGIN
  INSERT OR IGNORE INTO `stars_ledger` (
    `id`,
    `telegram_user_id`,
    `event_type`,
    `stars_delta`,
    `source_order_id`,
    `source_order_item_id`,
    `idempotency_key`,
    `metadata`,
    `created_at`
  )
  SELECT
    lower(hex(randomblob(16))),
    NEW.telegram_user_id,
    'credit',
    oi.quantity,
    NEW.id,
    oi.id,
    'order-item:' || oi.id || ':stars-credit',
    '{"source":"order_completion"}',
    COALESCE(NEW.completed_at, NEW.updated_at)
  FROM `order_items` oi
  WHERE oi.order_id = NEW.id
    AND oi.product_type = 'telegram_stars'
    AND oi.quantity > 0;
END;
