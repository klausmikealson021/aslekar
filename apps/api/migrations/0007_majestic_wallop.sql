ALTER TABLE `telegram_miniapp_sessions` ADD `token_hash` text;--> statement-breakpoint
ALTER TABLE `telegram_miniapp_sessions` ADD `expires_at` integer;--> statement-breakpoint
ALTER TABLE `telegram_miniapp_sessions` ADD `last_activity_at` integer;--> statement-breakpoint
ALTER TABLE `telegram_miniapp_sessions` ADD `revoked_at` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_miniapp_sessions_token_hash_unique` ON `telegram_miniapp_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_expires_at_idx` ON `telegram_miniapp_sessions` (`expires_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_last_activity_idx` ON `telegram_miniapp_sessions` (`last_activity_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_revoked_at_idx` ON `telegram_miniapp_sessions` (`revoked_at`);