CREATE TABLE `telegram_stars_pricing_tiers` (
	`id` text PRIMARY KEY NOT NULL,
	`min_quantity` integer NOT NULL,
	`max_quantity` integer NOT NULL,
	`profit_percent` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_stars_pricing_tiers_min_quantity_unique` ON `telegram_stars_pricing_tiers` (`min_quantity`);--> statement-breakpoint
ALTER TABLE `telegram_stars_pricing` ADD `fixed_order_fee` integer DEFAULT 20000 NOT NULL;--> statement-breakpoint
ALTER TABLE `telegram_stars_pricing` ADD `fixed_order_fee_currency_code` text DEFAULT 'TMN' NOT NULL REFERENCES currencies(code);--> statement-breakpoint
ALTER TABLE `telegram_stars_pricing` DROP COLUMN `profit_percent`;