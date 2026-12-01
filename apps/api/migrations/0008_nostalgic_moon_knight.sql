DROP INDEX `exchange_rates_selected_idx`;--> statement-breakpoint
ALTER TABLE `exchange_rates` ADD `rate_side` text DEFAULT 'reference' NOT NULL;--> statement-breakpoint
ALTER TABLE `exchange_rates` ADD `expires_at` integer;--> statement-breakpoint
ALTER TABLE `exchange_rates` ADD `metadata` text;--> statement-breakpoint
CREATE UNIQUE INDEX `exchange_rates_one_selected_per_side_unique` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`rate_side`) WHERE "exchange_rates"."is_selected" = 1;