PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_telegram_stars_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`currency_code` text DEFAULT 'USDT' NOT NULL,
	`pricing_unit` integer DEFAULT 100 NOT NULL,
	`purchase_price` integer NOT NULL,
	`profit_percent` integer DEFAULT 0 NOT NULL,
	`min_quantity` integer DEFAULT 100 NOT NULL,
	`max_quantity` integer DEFAULT 10000000 NOT NULL,
	`rounding_mode` text DEFAULT 'ceil' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_telegram_stars_pricing`("id", "currency_code", "pricing_unit", "purchase_price", "profit_percent", "min_quantity", "max_quantity", "rounding_mode", "is_active", "created_at", "updated_at") SELECT "id", "currency_code", "pricing_unit", "purchase_price", "profit_percent", "min_quantity", "max_quantity", "rounding_mode", "is_active", "created_at", "updated_at" FROM `telegram_stars_pricing`;--> statement-breakpoint
DROP TABLE `telegram_stars_pricing`;--> statement-breakpoint
ALTER TABLE `__new_telegram_stars_pricing` RENAME TO `telegram_stars_pricing`;--> statement-breakpoint
PRAGMA foreign_keys=ON;