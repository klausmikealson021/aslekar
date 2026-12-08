CREATE TABLE `order_receipt_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`token_hash` text NOT NULL,
	`order_id` text NOT NULL,
	`payment_id` text NOT NULL,
	`telegram_user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`used_at` integer,
	`revoked_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `order_receipt_tokens_hash_unique` ON `order_receipt_tokens` (`token_hash`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_order_idx` ON `order_receipt_tokens` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_payment_idx` ON `order_receipt_tokens` (`payment_id`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_user_idx` ON `order_receipt_tokens` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_expiry_idx` ON `order_receipt_tokens` (`expires_at`);--> statement-breakpoint
ALTER TABLE `orders` ADD `idempotency_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `orders_idempotency_key_unique` ON `orders` (`idempotency_key`);--> statement-breakpoint
ALTER TABLE `payments` ADD `idempotency_key` text;--> statement-breakpoint
ALTER TABLE `payments` ADD `proof_file_unique_id` text;--> statement-breakpoint
ALTER TABLE `payments` ADD `proof_telegram_chat_id` text;--> statement-breakpoint
ALTER TABLE `payments` ADD `proof_telegram_message_id` integer;--> statement-breakpoint
ALTER TABLE `payments` ADD `proof_telegram_user_id` text;--> statement-breakpoint
ALTER TABLE `payments` ADD `proof_received_at` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `payments_idempotency_key_unique` ON `payments` (`idempotency_key`);