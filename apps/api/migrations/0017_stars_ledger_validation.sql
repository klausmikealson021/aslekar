PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_stars_ledger` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`event_type` text NOT NULL,
	`stars_delta` integer NOT NULL,
	`source_order_id` text,
	`source_order_item_id` text,
	`idempotency_key` text NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL,
	CONSTRAINT "stars_ledger_check_1" CHECK(`event_type` IN ('credit', 'adjustment')),
	CONSTRAINT "stars_ledger_check_2" CHECK(`stars_delta` <> 0)
);
--> statement-breakpoint
INSERT INTO `__new_stars_ledger`("id", "telegram_user_id", "event_type", "stars_delta", "source_order_id", "source_order_item_id", "idempotency_key", "metadata", "created_at") SELECT "id", "telegram_user_id", "event_type", "stars_delta", "source_order_id", "source_order_item_id", "idempotency_key", "metadata", "created_at" FROM `stars_ledger`;--> statement-breakpoint
DROP TABLE `stars_ledger`;--> statement-breakpoint
ALTER TABLE `__new_stars_ledger` RENAME TO `stars_ledger`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `stars_ledger_idempotency_unique` ON `stars_ledger` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `stars_ledger_user_date_idx` ON `stars_ledger` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_users_bot_status_idx` ON `telegram_miniapp_users` (`bot_status`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_users_bot_started_at_idx` ON `telegram_miniapp_users` (`bot_started_at`);