CREATE TABLE `audit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actor_telegram_user_id` text,
	`action_key` text NOT NULL,
	`resource_type` text NOT NULL,
	`resource_id` text,
	`result` text NOT NULL,
	`description` text,
	`old_value` text,
	`new_value` text,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`actor_telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `currencies` (
	`code` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`symbol` text,
	`decimal_places` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `exchange_rate_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text NOT NULL,
	`name` text NOT NULL,
	`source_type` text NOT NULL,
	`priority` integer DEFAULT 100 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `exchange_rate_sources_source_key_unique` ON `exchange_rate_sources` (`source_key`);--> statement-breakpoint
CREATE INDEX `exchange_rate_sources_active_idx` ON `exchange_rate_sources` (`is_active`,`priority`);--> statement-breakpoint
CREATE TABLE `exchange_rate_update_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`attempt_count` integer DEFAULT 0 NOT NULL,
	`total_sources` integer DEFAULT 0 NOT NULL,
	`successful_sources` integer DEFAULT 0 NOT NULL,
	`failed_sources` integer DEFAULT 0 NOT NULL,
	`total_rates_updated` integer DEFAULT 0 NOT NULL,
	`error_message` text,
	`metadata` text,
	`started_at` integer NOT NULL,
	`finished_at` integer
);
--> statement-breakpoint
CREATE INDEX `exchange_rate_update_logs_date_idx` ON `exchange_rate_update_logs` (`started_at`);--> statement-breakpoint
CREATE INDEX `exchange_rate_update_logs_status_idx` ON `exchange_rate_update_logs` (`status`);--> statement-breakpoint
CREATE TABLE `exchange_rates` (
	`id` text PRIMARY KEY NOT NULL,
	`base_currency_code` text NOT NULL,
	`quote_currency_code` text NOT NULL,
	`rate_side` text DEFAULT 'reference' NOT NULL,
	`rate_value` integer NOT NULL,
	`rate_scale` integer DEFAULT 1000000000 NOT NULL,
	`source_id` text NOT NULL,
	`is_manual` integer DEFAULT false NOT NULL,
	`is_selected` integer DEFAULT false NOT NULL,
	`fetched_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer,
	`metadata` text,
	FOREIGN KEY (`base_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`quote_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`source_id`) REFERENCES `exchange_rate_sources`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `exchange_rates_pair_date_idx` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`fetched_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `exchange_rates_one_selected_per_side_unique` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`rate_side`) WHERE "exchange_rates"."is_selected" = 1;--> statement-breakpoint
CREATE TABLE `gift_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`gift_model_id` text NOT NULL,
	`gift_version_id` text NOT NULL,
	`asset_type` text NOT NULL,
	`source_type` text NOT NULL,
	`mime_type` text,
	`storage_provider` text NOT NULL,
	`storage_key` text NOT NULL,
	`file_name` text,
	`file_size` integer,
	`sha256` text,
	`telegram_file_id` text,
	`width` integer,
	`height` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`gift_model_id`) REFERENCES `gift_models`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gift_version_id`) REFERENCES `gift_versions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `gift_current_state` (
	`gift_model_id` text PRIMARY KEY NOT NULL,
	`current_version_id` text,
	`purchase_stars` integer,
	`convert_stars` integer,
	`is_limited` integer,
	`is_sold_out` integer,
	`is_premium_only` integer,
	`availability` text,
	`per_user_availability` text,
	`sold_out_info` text,
	`upgrade_stars` integer,
	`upgrade_variants` text,
	`locked_until` integer,
	`resale_floor_price` integer,
	`has_peer_color` integer,
	`sticker_source_type` text,
	`sticker_mime_type` text,
	`sticker_emoji` text,
	`sticker_width` integer,
	`sticker_height` integer,
	`sticker_file_name` text,
	`sticker_is_valid` integer,
	`raw_data` text,
	`first_seen_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gift_model_id`) REFERENCES `gift_models`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `gift_models` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_gift_id` text NOT NULL,
	`slug` text NOT NULL,
	`title` text,
	`emoji` text NOT NULL,
	`display_order` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gift_models_telegram_gift_id_unique` ON `gift_models` (`telegram_gift_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gift_models_slug_unique` ON `gift_models` (`slug`);--> statement-breakpoint
CREATE TABLE `gift_sync_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`total_fetched` integer DEFAULT 0 NOT NULL,
	`total_created` integer DEFAULT 0 NOT NULL,
	`total_updated` integer DEFAULT 0 NOT NULL,
	`total_unchanged` integer DEFAULT 0 NOT NULL,
	`total_failed` integer DEFAULT 0 NOT NULL,
	`error_message` text,
	`metadata` text,
	`started_at` integer NOT NULL,
	`finished_at` integer
);
--> statement-breakpoint
CREATE TABLE `gift_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`gift_model_id` text NOT NULL,
	`version_number` integer NOT NULL,
	`previous_version_id` text,
	`change_type` text NOT NULL,
	`changed_fields` text,
	`title` text,
	`purchase_stars` integer,
	`convert_stars` integer,
	`is_limited` integer,
	`is_sold_out` integer,
	`is_premium_only` integer,
	`sticker_source_type` text,
	`sticker_mime_type` text,
	`sticker_emoji` text,
	`sticker_width` integer,
	`sticker_height` integer,
	`snapshot` text NOT NULL,
	`source_payload` text,
	`detected_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`gift_model_id`) REFERENCES `gift_models`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gift_versions_model_version_unique` ON `gift_versions` (`gift_model_id`,`version_number`);--> statement-breakpoint
CREATE TABLE `notification_outbox` (
	`id` text PRIMARY KEY NOT NULL,
	`user_notification_id` text,
	`recipient_telegram_user_id` text NOT NULL,
	`channel` text DEFAULT 'telegram' NOT NULL,
	`dedupe_key` text NOT NULL,
	`payload` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`attempt_count` integer DEFAULT 0 NOT NULL,
	`max_attempts` integer DEFAULT 5 NOT NULL,
	`next_attempt_at` integer NOT NULL,
	`locked_at` integer,
	`sent_at` integer,
	`last_error` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_notification_id`) REFERENCES `user_notifications`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`recipient_telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notification_outbox_dedupe_unique` ON `notification_outbox` (`dedupe_key`);--> statement-breakpoint
CREATE INDEX `notification_outbox_retry_idx` ON `notification_outbox` (`status`,`next_attempt_at`);--> statement-breakpoint
CREATE INDEX `notification_outbox_order_recipient_idx` ON `notification_outbox` (`recipient_telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`product_type` text NOT NULL,
	`product_ref_id` text NOT NULL,
	`variant_key` text,
	`product_title` text NOT NULL,
	`quantity` integer NOT NULL,
	`currency_code` text NOT NULL,
	`unit_price` integer NOT NULL,
	`total_price` integer NOT NULL,
	`base_currency_code` text,
	`base_purchase_amount` integer,
	`base_profit_amount` integer,
	`product_snapshot` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`base_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_items_product_idx` ON `order_items` (`product_type`,`product_ref_id`);--> statement-breakpoint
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
CREATE TABLE `order_status_history` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`previous_status` text,
	`new_status` text NOT NULL,
	`changed_by` text,
	`description` text,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`changed_by`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `order_status_history_order_idx` ON `order_status_history` (`order_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`order_number` text NOT NULL,
	`idempotency_key` text,
	`telegram_user_id` text NOT NULL,
	`status` text DEFAULT 'pending_payment' NOT NULL,
	`currency_code` text NOT NULL,
	`subtotal` integer NOT NULL,
	`discount_amount` integer DEFAULT 0 NOT NULL,
	`total_amount` integer NOT NULL,
	`paid_amount` integer DEFAULT 0 NOT NULL,
	`refunded_amount` integer DEFAULT 0 NOT NULL,
	`customer_note` text,
	`admin_note` text,
	`expires_at` integer,
	`paid_at` integer,
	`completed_at` integer,
	`cancelled_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);--> statement-breakpoint
CREATE INDEX `orders_user_date_idx` ON `orders` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_status_date_idx` ON `orders` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_number_idx` ON `orders` (`order_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `orders_idempotency_key_unique` ON `orders` (`idempotency_key`);--> statement-breakpoint
CREATE TABLE `ordinary_gift_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`gift_model_id` text NOT NULL,
	`profit_stars` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gift_model_id`) REFERENCES `gift_models`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ordinary_gift_pricing_model_unique` ON `ordinary_gift_pricing` (`gift_model_id`);--> statement-breakpoint
CREATE INDEX `ordinary_gift_pricing_active_idx` ON `ordinary_gift_pricing` (`is_active`);--> statement-breakpoint
CREATE TABLE `payment_events` (
	`id` text PRIMARY KEY NOT NULL,
	`payment_id` text NOT NULL,
	`event_type` text NOT NULL,
	`previous_status` text,
	`new_status` text,
	`actor_telegram_user_id` text,
	`description` text,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`actor_telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `payment_events_payment_idx` ON `payment_events` (`payment_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`wallet_transaction_id` text,
	`telegram_user_id` text NOT NULL,
	`payment_method` text NOT NULL,
	`provider` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`amount` integer NOT NULL,
	`currency_code` text NOT NULL,
	`external_reference` text,
	`proof_file_key` text,
	`idempotency_key` text,
	`proof_file_unique_id` text,
	`proof_telegram_chat_id` text,
	`proof_telegram_message_id` integer,
	`proof_telegram_user_id` text,
	`proof_received_at` integer,
	`customer_note` text,
	`admin_note` text,
	`reviewed_by` text,
	`reviewed_at` integer,
	`paid_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`wallet_transaction_id`) REFERENCES `wallet_transactions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reviewed_by`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `payments_order_idx` ON `payments` (`order_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `payments_wallet_transaction_unique` ON `payments` (`wallet_transaction_id`);--> statement-breakpoint
CREATE INDEX `payments_user_date_idx` ON `payments` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `payments_status_idx` ON `payments` (`status`);--> statement-breakpoint
CREATE INDEX `payments_external_reference_idx` ON `payments` (`external_reference`);--> statement-breakpoint
CREATE UNIQUE INDEX `payments_idempotency_key_unique` ON `payments` (`idempotency_key`);--> statement-breakpoint
CREATE TABLE `premium_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`duration_months` integer NOT NULL,
	`currency_code` text DEFAULT 'USD' NOT NULL,
	`purchase_price` integer NOT NULL,
	`profit_amount` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `premium_duration_unique` ON `premium_pricing` (`duration_months`);--> statement-breakpoint
CREATE TABLE `pricing_run_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`pricing_run_id` text NOT NULL,
	`level` text NOT NULL,
	`product_type` text,
	`product_ref_id` text,
	`message` text NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`pricing_run_id`) REFERENCES `pricing_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `pricing_run_logs_run_idx` ON `pricing_run_logs` (`pricing_run_id`);--> statement-breakpoint
CREATE INDEX `pricing_run_logs_product_idx` ON `pricing_run_logs` (`product_type`,`product_ref_id`);--> statement-breakpoint
CREATE TABLE `pricing_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`trigger_type` text NOT NULL,
	`total_products` integer DEFAULT 0 NOT NULL,
	`total_calculated` integer DEFAULT 0 NOT NULL,
	`total_failed` integer DEFAULT 0 NOT NULL,
	`error_message` text,
	`metadata` text,
	`started_at` integer NOT NULL,
	`finished_at` integer
);
--> statement-breakpoint
CREATE INDEX `pricing_runs_date_idx` ON `pricing_runs` (`started_at`);--> statement-breakpoint
CREATE INDEX `pricing_runs_status_idx` ON `pricing_runs` (`status`);--> statement-breakpoint
CREATE TABLE `product_price_history` (
	`id` text PRIMARY KEY NOT NULL,
	`product_type` text NOT NULL,
	`product_ref_id` text NOT NULL,
	`variant_key` text NOT NULL,
	`base_currency_code` text NOT NULL,
	`quote_currency_code` text NOT NULL,
	`base_purchase_amount` integer NOT NULL,
	`base_profit_amount` integer NOT NULL,
	`base_sell_amount` integer NOT NULL,
	`quote_purchase_amount` integer NOT NULL,
	`quote_profit_amount` integer NOT NULL,
	`quote_sell_amount` integer NOT NULL,
	`exchange_rate_id` text,
	`pricing_run_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`base_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`quote_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`exchange_rate_id`) REFERENCES `exchange_rates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pricing_run_id`) REFERENCES `pricing_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `product_price_history_product_idx` ON `product_price_history` (`product_type`,`product_ref_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `product_price_history_currency_idx` ON `product_price_history` (`quote_currency_code`,`created_at`);--> statement-breakpoint
CREATE TABLE `product_price_quotes` (
	`id` text PRIMARY KEY NOT NULL,
	`product_type` text NOT NULL,
	`product_ref_id` text NOT NULL,
	`variant_key` text NOT NULL,
	`base_currency_code` text NOT NULL,
	`quote_currency_code` text NOT NULL,
	`base_purchase_amount` integer NOT NULL,
	`base_profit_amount` integer NOT NULL,
	`base_sell_amount` integer NOT NULL,
	`quote_purchase_amount` integer NOT NULL,
	`quote_profit_amount` integer NOT NULL,
	`quote_sell_amount` integer NOT NULL,
	`exchange_rate_id` text,
	`pricing_run_id` text,
	`status` text DEFAULT 'valid' NOT NULL,
	`calculated_at` integer NOT NULL,
	`valid_until` integer,
	FOREIGN KEY (`base_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`quote_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`exchange_rate_id`) REFERENCES `exchange_rates`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pricing_run_id`) REFERENCES `pricing_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `product_price_quotes_unique` ON `product_price_quotes` (`product_type`,`product_ref_id`,`variant_key`,`quote_currency_code`);--> statement-breakpoint
CREATE INDEX `product_price_quotes_status_idx` ON `product_price_quotes` (`status`);--> statement-breakpoint
CREATE INDEX `product_price_quotes_product_idx` ON `product_price_quotes` (`product_type`,`product_ref_id`);--> statement-breakpoint
CREATE TABLE `refunds` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`payment_id` text,
	`telegram_user_id` text NOT NULL,
	`amount` integer NOT NULL,
	`currency_code` text NOT NULL,
	`refund_method` text NOT NULL,
	`status` text DEFAULT 'requested' NOT NULL,
	`reason` text,
	`admin_note` text,
	`reviewed_by` text,
	`reviewed_at` integer,
	`completed_at` integer,
	`wallet_transaction_id` text,
	`external_reference` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reviewed_by`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`wallet_transaction_id`) REFERENCES `wallet_transactions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `refunds_order_idx` ON `refunds` (`order_id`);--> statement-breakpoint
CREATE INDEX `refunds_payment_idx` ON `refunds` (`payment_id`);--> statement-breakpoint
CREATE INDEX `refunds_user_date_idx` ON `refunds` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `refunds_wallet_transaction_unique` ON `refunds` (`wallet_transaction_id`);--> statement-breakpoint
CREATE INDEX `refunds_status_idx` ON `refunds` (`status`);--> statement-breakpoint
CREATE TABLE `stars_ledger` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`event_type` text NOT NULL,
	`stars_delta` integer NOT NULL,
	`source_order_id` text,
	`source_order_item_id` text,
	`idempotency_key` text NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `stars_ledger_idempotency_unique` ON `stars_ledger` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `stars_ledger_user_date_idx` ON `stars_ledger` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `telegram_account_permissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`telegram_user_id` text NOT NULL,
	`permission_key` text NOT NULL,
	`permission_name` text NOT NULL,
	`is_granted` integer DEFAULT true NOT NULL,
	`description` text,
	`granted_by` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`granted_by`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `telegram_account_usernames` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`telegram_user_id` text NOT NULL,
	`username` text NOT NULL,
	`display_name` text,
	`recorded_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `telegram_accounts` (
	`telegram_user_id` text PRIMARY KEY NOT NULL,
	`display_name` text,
	`username` text,
	`account_type` text NOT NULL,
	`connection_type` text,
	`status` text DEFAULT 'active' NOT NULL,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `telegram_bot_pending_receipts` (
	`id` text PRIMARY KEY NOT NULL,
	`receipt_token_id` text NOT NULL,
	`payment_id` text NOT NULL,
	`order_id` text NOT NULL,
	`telegram_user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`receipt_token_id`) REFERENCES `order_receipt_tokens`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_bot_pending_receipts_token_unique` ON `telegram_bot_pending_receipts` (`receipt_token_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_bot_pending_receipts_user_unique` ON `telegram_bot_pending_receipts` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `telegram_bot_pending_receipts_expiry_idx` ON `telegram_bot_pending_receipts` (`expires_at`);--> statement-breakpoint
CREATE INDEX `telegram_bot_pending_receipts_payment_idx` ON `telegram_bot_pending_receipts` (`payment_id`);--> statement-breakpoint
CREATE TABLE `telegram_miniapp_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`auth_date` integer,
	`can_send_after` integer,
	`query_id` text,
	`chat_join_request_query_id` text,
	`start_param` text,
	`token_hash` text,
	`expires_at` integer,
	`last_activity_at` integer,
	`revoked_at` integer,
	`launch_chat_type` text,
	`chat_instance` text,
	`chat_id` text,
	`chat_type` text,
	`chat_title` text,
	`chat_username` text,
	`chat_photo_url` text,
	`receiver_id` text,
	`receiver_first_name` text,
	`receiver_last_name` text,
	`receiver_username` text,
	`receiver_language_code` text,
	`receiver_is_bot` integer,
	`receiver_is_premium` integer,
	`receiver_photo_url` text,
	`platform` text,
	`telegram_version` text,
	`miniapp_version` text,
	`color_scheme` text,
	`theme_params` text,
	`viewport_data` text,
	`safe_area_data` text,
	`device_capabilities` text,
	`launch_context` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_user_idx` ON `telegram_miniapp_sessions` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_auth_date_idx` ON `telegram_miniapp_sessions` (`auth_date`);--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_miniapp_sessions_token_hash_unique` ON `telegram_miniapp_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_expires_at_idx` ON `telegram_miniapp_sessions` (`expires_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_last_activity_idx` ON `telegram_miniapp_sessions` (`last_activity_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_revoked_at_idx` ON `telegram_miniapp_sessions` (`revoked_at`);--> statement-breakpoint
CREATE TABLE `telegram_miniapp_user_data` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`data_key` text NOT NULL,
	`data_category` text NOT NULL,
	`data_type` text NOT NULL,
	`data_value` text NOT NULL,
	`source` text NOT NULL,
	`permission_status` text,
	`collected_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `telegram_miniapp_user_data_user_idx` ON `telegram_miniapp_user_data` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_user_data_key_idx` ON `telegram_miniapp_user_data` (`telegram_user_id`,`data_key`);--> statement-breakpoint
CREATE TABLE `telegram_miniapp_users` (
	`telegram_user_id` text PRIMARY KEY NOT NULL,
	`public_id` text,
	`first_name` text,
	`last_name` text,
	`username` text,
	`language_code` text,
	`photo_url` text,
	`profile_header_image` text,
	`is_bot` integer,
	`is_premium` integer,
	`added_to_attachment_menu` integer,
	`allows_write_to_pm` integer,
	`bot_chat_id` text,
	`bot_started_at` integer,
	`bot_last_seen_at` integer,
	`bot_last_message_at` integer,
	`bot_blocked_at` integer,
	`bot_status` text DEFAULT 'not_started' NOT NULL,
	`first_seen_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	`profile_updated_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_miniapp_users_public_id_unique` ON `telegram_miniapp_users` (`public_id`);--> statement-breakpoint
CREATE TABLE `telegram_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`session_name` text NOT NULL,
	`connection_type` text NOT NULL,
	`secret_reference` text,
	`status` text DEFAULT 'inactive' NOT NULL,
	`last_checked_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `telegram_stars_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`currency_code` text DEFAULT 'USDT' NOT NULL,
	`pricing_unit` integer DEFAULT 100 NOT NULL,
	`purchase_price` integer NOT NULL,
	`fixed_order_fee` integer DEFAULT 20000 NOT NULL,
	`fixed_order_fee_currency_code` text DEFAULT 'TMN' NOT NULL,
	`min_quantity` integer DEFAULT 100 NOT NULL,
	`max_quantity` integer DEFAULT 10000000 NOT NULL,
	`rounding_mode` text DEFAULT 'ceil' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`fixed_order_fee_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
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
CREATE TABLE `user_notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`recipient_telegram_user_id` text NOT NULL,
	`order_id` text,
	`notification_type` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`payload` text,
	`read_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`recipient_telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `user_notifications_recipient_date_idx` ON `user_notifications` (`recipient_telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `user_notifications_order_idx` ON `user_notifications` (`order_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `wallet_credit_lots` (
	`id` text PRIMARY KEY NOT NULL,
	`wallet_id` text NOT NULL,
	`credit_transaction_id` text NOT NULL,
	`balance_type` text NOT NULL,
	`original_amount` integer NOT NULL,
	`remaining_amount` integer NOT NULL,
	`expires_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`wallet_id`) REFERENCES `wallets`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`credit_transaction_id`) REFERENCES `wallet_transactions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wallet_credit_lots_transaction_unique` ON `wallet_credit_lots` (`credit_transaction_id`);--> statement-breakpoint
CREATE INDEX `wallet_credit_lots_wallet_idx` ON `wallet_credit_lots` (`wallet_id`);--> statement-breakpoint
CREATE INDEX `wallet_credit_lots_expiration_idx` ON `wallet_credit_lots` (`expires_at`);--> statement-breakpoint
CREATE TABLE `wallet_transaction_allocations` (
	`id` text PRIMARY KEY NOT NULL,
	`debit_transaction_id` text NOT NULL,
	`credit_lot_id` text NOT NULL,
	`amount` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`debit_transaction_id`) REFERENCES `wallet_transactions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`credit_lot_id`) REFERENCES `wallet_credit_lots`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `wallet_allocations_debit_idx` ON `wallet_transaction_allocations` (`debit_transaction_id`);--> statement-breakpoint
CREATE INDEX `wallet_allocations_credit_lot_idx` ON `wallet_transaction_allocations` (`credit_lot_id`);--> statement-breakpoint
CREATE TABLE `wallet_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`wallet_id` text NOT NULL,
	`order_id` text,
	`telegram_user_id` text NOT NULL,
	`balance_type` text NOT NULL,
	`amount` integer NOT NULL,
	`source_type` text NOT NULL,
	`source_id` text,
	`description` text,
	`idempotency_key` text NOT NULL,
	`actor_telegram_user_id` text,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`wallet_id`) REFERENCES `wallets`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`actor_telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wallet_transactions_idempotency_unique` ON `wallet_transactions` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_wallet_date_idx` ON `wallet_transactions` (`wallet_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_user_date_idx` ON `wallet_transactions` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_order_idx` ON `wallet_transactions` (`order_id`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_source_idx` ON `wallet_transactions` (`source_type`,`source_id`);--> statement-breakpoint
CREATE TABLE `wallets` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`currency` text NOT NULL,
	`gift_balance` integer DEFAULT 0 NOT NULL,
	`refund_balance` integer DEFAULT 0 NOT NULL,
	`purchased_balance` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`currency`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wallets_user_currency_unique` ON `wallets` (`telegram_user_id`,`currency`);--> statement-breakpoint
CREATE INDEX `wallets_user_idx` ON `wallets` (`telegram_user_id`);