PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_audit_logs` (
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
INSERT INTO `__new_audit_logs`("id", "actor_telegram_user_id", "action_key", "resource_type", "resource_id", "result", "description", "old_value", "new_value", "metadata", "created_at") SELECT "id", "actor_telegram_user_id", "action_key", "resource_type", "resource_id", "result", "description", "old_value", "new_value", "metadata", "created_at" FROM `audit_logs`;--> statement-breakpoint
DROP TABLE `audit_logs`;--> statement-breakpoint
ALTER TABLE `__new_audit_logs` RENAME TO `audit_logs`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_gift_assets` (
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
INSERT INTO `__new_gift_assets`("id", "gift_model_id", "gift_version_id", "asset_type", "source_type", "mime_type", "storage_provider", "storage_key", "file_name", "file_size", "sha256", "telegram_file_id", "width", "height", "created_at") SELECT "id", "gift_model_id", "gift_version_id", "asset_type", "source_type", "mime_type", "storage_provider", "storage_key", "file_name", "file_size", "sha256", "telegram_file_id", "width", "height", "created_at" FROM `gift_assets`;--> statement-breakpoint
DROP TABLE `gift_assets`;--> statement-breakpoint
ALTER TABLE `__new_gift_assets` RENAME TO `gift_assets`;--> statement-breakpoint
CREATE TABLE `__new_gift_current_state` (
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
INSERT INTO `__new_gift_current_state`("gift_model_id", "current_version_id", "purchase_stars", "convert_stars", "is_limited", "is_sold_out", "is_premium_only", "availability", "per_user_availability", "sold_out_info", "upgrade_stars", "upgrade_variants", "locked_until", "resale_floor_price", "has_peer_color", "sticker_source_type", "sticker_mime_type", "sticker_emoji", "sticker_width", "sticker_height", "sticker_file_name", "sticker_is_valid", "raw_data", "first_seen_at", "last_seen_at", "updated_at") SELECT "gift_model_id", "current_version_id", "purchase_stars", "convert_stars", "is_limited", "is_sold_out", "is_premium_only", "availability", "per_user_availability", "sold_out_info", "upgrade_stars", "upgrade_variants", "locked_until", "resale_floor_price", "has_peer_color", "sticker_source_type", "sticker_mime_type", "sticker_emoji", "sticker_width", "sticker_height", "sticker_file_name", "sticker_is_valid", "raw_data", "first_seen_at", "last_seen_at", "updated_at" FROM `gift_current_state`;--> statement-breakpoint
DROP TABLE `gift_current_state`;--> statement-breakpoint
ALTER TABLE `__new_gift_current_state` RENAME TO `gift_current_state`;--> statement-breakpoint
CREATE TABLE `__new_gift_models` (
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
INSERT INTO `__new_gift_models`("id", "telegram_gift_id", "slug", "title", "emoji", "display_order", "is_active", "created_at", "updated_at") SELECT "id", "telegram_gift_id", "slug", "title", "emoji", "display_order", "is_active", "created_at", "updated_at" FROM `gift_models`;--> statement-breakpoint
DROP TABLE `gift_models`;--> statement-breakpoint
ALTER TABLE `__new_gift_models` RENAME TO `gift_models`;--> statement-breakpoint
CREATE UNIQUE INDEX `gift_models_telegram_gift_id_unique` ON `gift_models` (`telegram_gift_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gift_models_slug_unique` ON `gift_models` (`slug`);--> statement-breakpoint
CREATE TABLE `__new_gift_sync_logs` (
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
INSERT INTO `__new_gift_sync_logs`("id", "status", "total_fetched", "total_created", "total_updated", "total_unchanged", "total_failed", "error_message", "metadata", "started_at", "finished_at") SELECT "id", "status", "total_fetched", "total_created", "total_updated", "total_unchanged", "total_failed", "error_message", "metadata", "started_at", "finished_at" FROM `gift_sync_logs`;--> statement-breakpoint
DROP TABLE `gift_sync_logs`;--> statement-breakpoint
ALTER TABLE `__new_gift_sync_logs` RENAME TO `gift_sync_logs`;--> statement-breakpoint
CREATE TABLE `__new_gift_versions` (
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
INSERT INTO `__new_gift_versions`("id", "gift_model_id", "version_number", "previous_version_id", "change_type", "changed_fields", "title", "purchase_stars", "convert_stars", "is_limited", "is_sold_out", "is_premium_only", "sticker_source_type", "sticker_mime_type", "sticker_emoji", "sticker_width", "sticker_height", "snapshot", "source_payload", "detected_at", "created_at") SELECT "id", "gift_model_id", "version_number", "previous_version_id", "change_type", "changed_fields", "title", "purchase_stars", "convert_stars", "is_limited", "is_sold_out", "is_premium_only", "sticker_source_type", "sticker_mime_type", "sticker_emoji", "sticker_width", "sticker_height", "snapshot", "source_payload", "detected_at", "created_at" FROM `gift_versions`;--> statement-breakpoint
DROP TABLE `gift_versions`;--> statement-breakpoint
ALTER TABLE `__new_gift_versions` RENAME TO `gift_versions`;--> statement-breakpoint
CREATE UNIQUE INDEX `gift_versions_model_version_unique` ON `gift_versions` (`gift_model_id`,`version_number`);--> statement-breakpoint
CREATE TABLE `__new_telegram_account_permissions` (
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
INSERT INTO `__new_telegram_account_permissions`("id", "telegram_user_id", "permission_key", "permission_name", "is_granted", "description", "granted_by", "created_at", "updated_at") SELECT "id", "telegram_user_id", "permission_key", "permission_name", "is_granted", "description", "granted_by", "created_at", "updated_at" FROM `telegram_account_permissions`;--> statement-breakpoint
DROP TABLE `telegram_account_permissions`;--> statement-breakpoint
ALTER TABLE `__new_telegram_account_permissions` RENAME TO `telegram_account_permissions`;--> statement-breakpoint
CREATE TABLE `__new_telegram_account_usernames` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`telegram_user_id` text NOT NULL,
	`username` text NOT NULL,
	`display_name` text,
	`recorded_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_telegram_account_usernames`("id", "telegram_user_id", "username", "display_name", "recorded_at") SELECT "id", "telegram_user_id", "username", "display_name", "recorded_at" FROM `telegram_account_usernames`;--> statement-breakpoint
DROP TABLE `telegram_account_usernames`;--> statement-breakpoint
ALTER TABLE `__new_telegram_account_usernames` RENAME TO `telegram_account_usernames`;--> statement-breakpoint
CREATE TABLE `__new_telegram_accounts` (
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
INSERT INTO `__new_telegram_accounts`("telegram_user_id", "display_name", "username", "account_type", "connection_type", "status", "description", "created_at", "updated_at") SELECT "telegram_user_id", "display_name", "username", "account_type", "connection_type", "status", "description", "created_at", "updated_at" FROM `telegram_accounts`;--> statement-breakpoint
DROP TABLE `telegram_accounts`;--> statement-breakpoint
ALTER TABLE `__new_telegram_accounts` RENAME TO `telegram_accounts`;--> statement-breakpoint
CREATE TABLE `__new_telegram_sessions` (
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
INSERT INTO `__new_telegram_sessions`("id", "telegram_user_id", "session_name", "connection_type", "secret_reference", "status", "last_checked_at", "created_at", "updated_at") SELECT "id", "telegram_user_id", "session_name", "connection_type", "secret_reference", "status", "last_checked_at", "created_at", "updated_at" FROM `telegram_sessions`;--> statement-breakpoint
DROP TABLE `telegram_sessions`;--> statement-breakpoint
ALTER TABLE `__new_telegram_sessions` RENAME TO `telegram_sessions`;--> statement-breakpoint
CREATE TABLE `__new_telegram_miniapp_sessions` (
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
INSERT INTO `__new_telegram_miniapp_sessions`("id", "telegram_user_id", "auth_date", "can_send_after", "query_id", "chat_join_request_query_id", "start_param", "token_hash", "expires_at", "last_activity_at", "revoked_at", "launch_chat_type", "chat_instance", "chat_id", "chat_type", "chat_title", "chat_username", "chat_photo_url", "receiver_id", "receiver_first_name", "receiver_last_name", "receiver_username", "receiver_language_code", "receiver_is_bot", "receiver_is_premium", "receiver_photo_url", "platform", "telegram_version", "miniapp_version", "color_scheme", "theme_params", "viewport_data", "safe_area_data", "device_capabilities", "launch_context", "created_at") SELECT "id", "telegram_user_id", "auth_date", "can_send_after", "query_id", "chat_join_request_query_id", "start_param", "token_hash", "expires_at", "last_activity_at", "revoked_at", "launch_chat_type", "chat_instance", "chat_id", "chat_type", "chat_title", "chat_username", "chat_photo_url", "receiver_id", "receiver_first_name", "receiver_last_name", "receiver_username", "receiver_language_code", "receiver_is_bot", "receiver_is_premium", "receiver_photo_url", "platform", "telegram_version", "miniapp_version", "color_scheme", "theme_params", "viewport_data", "safe_area_data", "device_capabilities", "launch_context", "created_at" FROM `telegram_miniapp_sessions`;--> statement-breakpoint
DROP TABLE `telegram_miniapp_sessions`;--> statement-breakpoint
ALTER TABLE `__new_telegram_miniapp_sessions` RENAME TO `telegram_miniapp_sessions`;--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_user_idx` ON `telegram_miniapp_sessions` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_auth_date_idx` ON `telegram_miniapp_sessions` (`auth_date`);--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_miniapp_sessions_token_hash_unique` ON `telegram_miniapp_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_expires_at_idx` ON `telegram_miniapp_sessions` (`expires_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_last_activity_idx` ON `telegram_miniapp_sessions` (`last_activity_at`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_sessions_revoked_at_idx` ON `telegram_miniapp_sessions` (`revoked_at`);--> statement-breakpoint
CREATE TABLE `__new_telegram_miniapp_user_data` (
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
INSERT INTO `__new_telegram_miniapp_user_data`("id", "telegram_user_id", "data_key", "data_category", "data_type", "data_value", "source", "permission_status", "collected_at", "created_at") SELECT "id", "telegram_user_id", "data_key", "data_category", "data_type", "data_value", "source", "permission_status", "collected_at", "created_at" FROM `telegram_miniapp_user_data`;--> statement-breakpoint
DROP TABLE `telegram_miniapp_user_data`;--> statement-breakpoint
ALTER TABLE `__new_telegram_miniapp_user_data` RENAME TO `telegram_miniapp_user_data`;--> statement-breakpoint
CREATE INDEX `telegram_miniapp_user_data_user_idx` ON `telegram_miniapp_user_data` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `telegram_miniapp_user_data_key_idx` ON `telegram_miniapp_user_data` (`telegram_user_id`,`data_key`);--> statement-breakpoint
CREATE TABLE `__new_telegram_miniapp_users` (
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
INSERT INTO `__new_telegram_miniapp_users`("telegram_user_id", "public_id", "first_name", "last_name", "username", "language_code", "photo_url", "profile_header_image", "is_bot", "is_premium", "added_to_attachment_menu", "allows_write_to_pm", "bot_chat_id", "bot_started_at", "bot_last_seen_at", "bot_last_message_at", "bot_blocked_at", "bot_status", "first_seen_at", "last_seen_at", "profile_updated_at", "created_at", "updated_at") SELECT "telegram_user_id", "public_id", "first_name", "last_name", "username", "language_code", "photo_url", "profile_header_image", "is_bot", "is_premium", "added_to_attachment_menu", "allows_write_to_pm", "bot_chat_id", "bot_started_at", "bot_last_seen_at", "bot_last_message_at", "bot_blocked_at", "bot_status", "first_seen_at", "last_seen_at", "profile_updated_at", "created_at", "updated_at" FROM `telegram_miniapp_users`;--> statement-breakpoint
DROP TABLE `telegram_miniapp_users`;--> statement-breakpoint
ALTER TABLE `__new_telegram_miniapp_users` RENAME TO `telegram_miniapp_users`;--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_miniapp_users_public_id_unique` ON `telegram_miniapp_users` (`public_id`);--> statement-breakpoint
CREATE TABLE `__new_currencies` (
	`code` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`symbol` text,
	`decimal_places` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_currencies`("code", "name", "symbol", "decimal_places", "is_active", "created_at", "updated_at") SELECT "code", "name", "symbol", "decimal_places", "is_active", "created_at", "updated_at" FROM `currencies`;--> statement-breakpoint
DROP TABLE `currencies`;--> statement-breakpoint
ALTER TABLE `__new_currencies` RENAME TO `currencies`;--> statement-breakpoint
CREATE TABLE `__new_exchange_rate_sources` (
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
INSERT INTO `__new_exchange_rate_sources`("id", "source_key", "name", "source_type", "priority", "is_active", "description", "created_at", "updated_at") SELECT "id", "source_key", "name", "source_type", "priority", "is_active", "description", "created_at", "updated_at" FROM `exchange_rate_sources`;--> statement-breakpoint
DROP TABLE `exchange_rate_sources`;--> statement-breakpoint
ALTER TABLE `__new_exchange_rate_sources` RENAME TO `exchange_rate_sources`;--> statement-breakpoint
CREATE UNIQUE INDEX `exchange_rate_sources_source_key_unique` ON `exchange_rate_sources` (`source_key`);--> statement-breakpoint
CREATE INDEX `exchange_rate_sources_active_idx` ON `exchange_rate_sources` (`is_active`,`priority`);--> statement-breakpoint
CREATE TABLE `__new_exchange_rate_update_logs` (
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
INSERT INTO `__new_exchange_rate_update_logs`("id", "status", "attempt_count", "total_sources", "successful_sources", "failed_sources", "total_rates_updated", "error_message", "metadata", "started_at", "finished_at") SELECT "id", "status", "attempt_count", "total_sources", "successful_sources", "failed_sources", "total_rates_updated", "error_message", "metadata", "started_at", "finished_at" FROM `exchange_rate_update_logs`;--> statement-breakpoint
DROP TABLE `exchange_rate_update_logs`;--> statement-breakpoint
ALTER TABLE `__new_exchange_rate_update_logs` RENAME TO `exchange_rate_update_logs`;--> statement-breakpoint
CREATE INDEX `exchange_rate_update_logs_date_idx` ON `exchange_rate_update_logs` (`started_at`);--> statement-breakpoint
CREATE INDEX `exchange_rate_update_logs_status_idx` ON `exchange_rate_update_logs` (`status`);--> statement-breakpoint
CREATE TABLE `__new_exchange_rates` (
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
INSERT INTO `__new_exchange_rates`("id", "base_currency_code", "quote_currency_code", "rate_side", "rate_value", "rate_scale", "source_id", "is_manual", "is_selected", "fetched_at", "created_at", "expires_at", "metadata") SELECT "id", "base_currency_code", "quote_currency_code", "rate_side", "rate_value", "rate_scale", "source_id", "is_manual", "is_selected", "fetched_at", "created_at", "expires_at", "metadata" FROM `exchange_rates`;--> statement-breakpoint
DROP TABLE `exchange_rates`;--> statement-breakpoint
ALTER TABLE `__new_exchange_rates` RENAME TO `exchange_rates`;--> statement-breakpoint
CREATE INDEX `exchange_rates_pair_date_idx` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`fetched_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `exchange_rates_one_selected_per_side_unique` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`rate_side`) WHERE "exchange_rates"."is_selected" = 1;--> statement-breakpoint
CREATE TABLE `__new_order_items` (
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
INSERT INTO `__new_order_items`("id", "order_id", "product_type", "product_ref_id", "variant_key", "product_title", "quantity", "currency_code", "unit_price", "total_price", "base_currency_code", "base_purchase_amount", "base_profit_amount", "product_snapshot", "created_at") SELECT "id", "order_id", "product_type", "product_ref_id", "variant_key", "product_title", "quantity", "currency_code", "unit_price", "total_price", "base_currency_code", "base_purchase_amount", "base_profit_amount", "product_snapshot", "created_at" FROM `order_items`;--> statement-breakpoint
DROP TABLE `order_items`;--> statement-breakpoint
ALTER TABLE `__new_order_items` RENAME TO `order_items`;--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_items_product_idx` ON `order_items` (`product_type`,`product_ref_id`);--> statement-breakpoint
CREATE TABLE `__new_order_status_history` (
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
INSERT INTO `__new_order_status_history`("id", "order_id", "previous_status", "new_status", "changed_by", "description", "metadata", "created_at") SELECT "id", "order_id", "previous_status", "new_status", "changed_by", "description", "metadata", "created_at" FROM `order_status_history`;--> statement-breakpoint
DROP TABLE `order_status_history`;--> statement-breakpoint
ALTER TABLE `__new_order_status_history` RENAME TO `order_status_history`;--> statement-breakpoint
CREATE INDEX `order_status_history_order_idx` ON `order_status_history` (`order_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `__new_orders` (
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
INSERT INTO `__new_orders`("id", "order_number", "idempotency_key", "telegram_user_id", "status", "currency_code", "subtotal", "discount_amount", "total_amount", "paid_amount", "refunded_amount", "customer_note", "admin_note", "expires_at", "paid_at", "completed_at", "cancelled_at", "created_at", "updated_at") SELECT "id", "order_number", "idempotency_key", "telegram_user_id", "status", "currency_code", "subtotal", "discount_amount", "total_amount", "paid_amount", "refunded_amount", "customer_note", "admin_note", "expires_at", "paid_at", "completed_at", "cancelled_at", "created_at", "updated_at" FROM `orders`;--> statement-breakpoint
DROP TABLE `orders`;--> statement-breakpoint
ALTER TABLE `__new_orders` RENAME TO `orders`;--> statement-breakpoint
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);--> statement-breakpoint
CREATE INDEX `orders_user_date_idx` ON `orders` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_status_date_idx` ON `orders` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_number_idx` ON `orders` (`order_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `orders_idempotency_key_unique` ON `orders` (`idempotency_key`);--> statement-breakpoint
CREATE TABLE `__new_ordinary_gift_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`gift_model_id` text NOT NULL,
	`profit_stars` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gift_model_id`) REFERENCES `gift_models`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_ordinary_gift_pricing`("id", "gift_model_id", "profit_stars", "is_active", "created_at", "updated_at") SELECT "id", "gift_model_id", "profit_stars", "is_active", "created_at", "updated_at" FROM `ordinary_gift_pricing`;--> statement-breakpoint
DROP TABLE `ordinary_gift_pricing`;--> statement-breakpoint
ALTER TABLE `__new_ordinary_gift_pricing` RENAME TO `ordinary_gift_pricing`;--> statement-breakpoint
CREATE UNIQUE INDEX `ordinary_gift_pricing_model_unique` ON `ordinary_gift_pricing` (`gift_model_id`);--> statement-breakpoint
CREATE INDEX `ordinary_gift_pricing_active_idx` ON `ordinary_gift_pricing` (`is_active`);--> statement-breakpoint
CREATE TABLE `__new_payment_events` (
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
INSERT INTO `__new_payment_events`("id", "payment_id", "event_type", "previous_status", "new_status", "actor_telegram_user_id", "description", "metadata", "created_at") SELECT "id", "payment_id", "event_type", "previous_status", "new_status", "actor_telegram_user_id", "description", "metadata", "created_at" FROM `payment_events`;--> statement-breakpoint
DROP TABLE `payment_events`;--> statement-breakpoint
ALTER TABLE `__new_payment_events` RENAME TO `payment_events`;--> statement-breakpoint
CREATE INDEX `payment_events_payment_idx` ON `payment_events` (`payment_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `__new_payments` (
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
INSERT INTO `__new_payments`("id", "order_id", "wallet_transaction_id", "telegram_user_id", "payment_method", "provider", "status", "amount", "currency_code", "external_reference", "proof_file_key", "idempotency_key", "proof_file_unique_id", "proof_telegram_chat_id", "proof_telegram_message_id", "proof_telegram_user_id", "proof_received_at", "customer_note", "admin_note", "reviewed_by", "reviewed_at", "paid_at", "created_at", "updated_at") SELECT "id", "order_id", "wallet_transaction_id", "telegram_user_id", "payment_method", "provider", "status", "amount", "currency_code", "external_reference", "proof_file_key", "idempotency_key", "proof_file_unique_id", "proof_telegram_chat_id", "proof_telegram_message_id", "proof_telegram_user_id", "proof_received_at", "customer_note", "admin_note", "reviewed_by", "reviewed_at", "paid_at", "created_at", "updated_at" FROM `payments`;--> statement-breakpoint
DROP TABLE `payments`;--> statement-breakpoint
ALTER TABLE `__new_payments` RENAME TO `payments`;--> statement-breakpoint
CREATE INDEX `payments_order_idx` ON `payments` (`order_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `payments_wallet_transaction_unique` ON `payments` (`wallet_transaction_id`);--> statement-breakpoint
CREATE INDEX `payments_user_date_idx` ON `payments` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `payments_status_idx` ON `payments` (`status`);--> statement-breakpoint
CREATE INDEX `payments_external_reference_idx` ON `payments` (`external_reference`);--> statement-breakpoint
CREATE UNIQUE INDEX `payments_idempotency_key_unique` ON `payments` (`idempotency_key`);--> statement-breakpoint
CREATE TABLE `__new_premium_pricing` (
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
INSERT INTO `__new_premium_pricing`("id", "duration_months", "currency_code", "purchase_price", "profit_amount", "is_active", "created_at", "updated_at") SELECT "id", "duration_months", "currency_code", "purchase_price", "profit_amount", "is_active", "created_at", "updated_at" FROM `premium_pricing`;--> statement-breakpoint
DROP TABLE `premium_pricing`;--> statement-breakpoint
ALTER TABLE `__new_premium_pricing` RENAME TO `premium_pricing`;--> statement-breakpoint
CREATE UNIQUE INDEX `premium_duration_unique` ON `premium_pricing` (`duration_months`);--> statement-breakpoint
CREATE TABLE `__new_pricing_run_logs` (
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
INSERT INTO `__new_pricing_run_logs`("id", "pricing_run_id", "level", "product_type", "product_ref_id", "message", "metadata", "created_at") SELECT "id", "pricing_run_id", "level", "product_type", "product_ref_id", "message", "metadata", "created_at" FROM `pricing_run_logs`;--> statement-breakpoint
DROP TABLE `pricing_run_logs`;--> statement-breakpoint
ALTER TABLE `__new_pricing_run_logs` RENAME TO `pricing_run_logs`;--> statement-breakpoint
CREATE INDEX `pricing_run_logs_run_idx` ON `pricing_run_logs` (`pricing_run_id`);--> statement-breakpoint
CREATE INDEX `pricing_run_logs_product_idx` ON `pricing_run_logs` (`product_type`,`product_ref_id`);--> statement-breakpoint
CREATE TABLE `__new_pricing_runs` (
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
INSERT INTO `__new_pricing_runs`("id", "status", "trigger_type", "total_products", "total_calculated", "total_failed", "error_message", "metadata", "started_at", "finished_at") SELECT "id", "status", "trigger_type", "total_products", "total_calculated", "total_failed", "error_message", "metadata", "started_at", "finished_at" FROM `pricing_runs`;--> statement-breakpoint
DROP TABLE `pricing_runs`;--> statement-breakpoint
ALTER TABLE `__new_pricing_runs` RENAME TO `pricing_runs`;--> statement-breakpoint
CREATE INDEX `pricing_runs_date_idx` ON `pricing_runs` (`started_at`);--> statement-breakpoint
CREATE INDEX `pricing_runs_status_idx` ON `pricing_runs` (`status`);--> statement-breakpoint
CREATE TABLE `__new_product_price_history` (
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
INSERT INTO `__new_product_price_history`("id", "product_type", "product_ref_id", "variant_key", "base_currency_code", "quote_currency_code", "base_purchase_amount", "base_profit_amount", "base_sell_amount", "quote_purchase_amount", "quote_profit_amount", "quote_sell_amount", "exchange_rate_id", "pricing_run_id", "created_at") SELECT "id", "product_type", "product_ref_id", "variant_key", "base_currency_code", "quote_currency_code", "base_purchase_amount", "base_profit_amount", "base_sell_amount", "quote_purchase_amount", "quote_profit_amount", "quote_sell_amount", "exchange_rate_id", "pricing_run_id", "created_at" FROM `product_price_history`;--> statement-breakpoint
DROP TABLE `product_price_history`;--> statement-breakpoint
ALTER TABLE `__new_product_price_history` RENAME TO `product_price_history`;--> statement-breakpoint
CREATE INDEX `product_price_history_product_idx` ON `product_price_history` (`product_type`,`product_ref_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `product_price_history_currency_idx` ON `product_price_history` (`quote_currency_code`,`created_at`);--> statement-breakpoint
CREATE TABLE `__new_product_price_quotes` (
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
INSERT INTO `__new_product_price_quotes`("id", "product_type", "product_ref_id", "variant_key", "base_currency_code", "quote_currency_code", "base_purchase_amount", "base_profit_amount", "base_sell_amount", "quote_purchase_amount", "quote_profit_amount", "quote_sell_amount", "exchange_rate_id", "pricing_run_id", "status", "calculated_at", "valid_until") SELECT "id", "product_type", "product_ref_id", "variant_key", "base_currency_code", "quote_currency_code", "base_purchase_amount", "base_profit_amount", "base_sell_amount", "quote_purchase_amount", "quote_profit_amount", "quote_sell_amount", "exchange_rate_id", "pricing_run_id", "status", "calculated_at", "valid_until" FROM `product_price_quotes`;--> statement-breakpoint
DROP TABLE `product_price_quotes`;--> statement-breakpoint
ALTER TABLE `__new_product_price_quotes` RENAME TO `product_price_quotes`;--> statement-breakpoint
CREATE UNIQUE INDEX `product_price_quotes_unique` ON `product_price_quotes` (`product_type`,`product_ref_id`,`variant_key`,`quote_currency_code`);--> statement-breakpoint
CREATE INDEX `product_price_quotes_status_idx` ON `product_price_quotes` (`status`);--> statement-breakpoint
CREATE INDEX `product_price_quotes_product_idx` ON `product_price_quotes` (`product_type`,`product_ref_id`);--> statement-breakpoint
CREATE TABLE `__new_refunds` (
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
INSERT INTO `__new_refunds`("id", "order_id", "payment_id", "telegram_user_id", "amount", "currency_code", "refund_method", "status", "reason", "admin_note", "reviewed_by", "reviewed_at", "completed_at", "wallet_transaction_id", "external_reference", "created_at", "updated_at") SELECT "id", "order_id", "payment_id", "telegram_user_id", "amount", "currency_code", "refund_method", "status", "reason", "admin_note", "reviewed_by", "reviewed_at", "completed_at", "wallet_transaction_id", "external_reference", "created_at", "updated_at" FROM `refunds`;--> statement-breakpoint
DROP TABLE `refunds`;--> statement-breakpoint
ALTER TABLE `__new_refunds` RENAME TO `refunds`;--> statement-breakpoint
CREATE INDEX `refunds_order_idx` ON `refunds` (`order_id`);--> statement-breakpoint
CREATE INDEX `refunds_payment_idx` ON `refunds` (`payment_id`);--> statement-breakpoint
CREATE INDEX `refunds_user_date_idx` ON `refunds` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `refunds_wallet_transaction_unique` ON `refunds` (`wallet_transaction_id`);--> statement-breakpoint
CREATE INDEX `refunds_status_idx` ON `refunds` (`status`);--> statement-breakpoint
CREATE TABLE `__new_wallet_credit_lots` (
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
INSERT INTO `__new_wallet_credit_lots`("id", "wallet_id", "credit_transaction_id", "balance_type", "original_amount", "remaining_amount", "expires_at", "created_at") SELECT "id", "wallet_id", "credit_transaction_id", "balance_type", "original_amount", "remaining_amount", "expires_at", "created_at" FROM `wallet_credit_lots`;--> statement-breakpoint
DROP TABLE `wallet_credit_lots`;--> statement-breakpoint
ALTER TABLE `__new_wallet_credit_lots` RENAME TO `wallet_credit_lots`;--> statement-breakpoint
CREATE UNIQUE INDEX `wallet_credit_lots_transaction_unique` ON `wallet_credit_lots` (`credit_transaction_id`);--> statement-breakpoint
CREATE INDEX `wallet_credit_lots_wallet_idx` ON `wallet_credit_lots` (`wallet_id`);--> statement-breakpoint
CREATE INDEX `wallet_credit_lots_expiration_idx` ON `wallet_credit_lots` (`expires_at`);--> statement-breakpoint
CREATE TABLE `__new_wallet_transaction_allocations` (
	`id` text PRIMARY KEY NOT NULL,
	`debit_transaction_id` text NOT NULL,
	`credit_lot_id` text NOT NULL,
	`amount` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`debit_transaction_id`) REFERENCES `wallet_transactions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`credit_lot_id`) REFERENCES `wallet_credit_lots`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_wallet_transaction_allocations`("id", "debit_transaction_id", "credit_lot_id", "amount", "created_at") SELECT "id", "debit_transaction_id", "credit_lot_id", "amount", "created_at" FROM `wallet_transaction_allocations`;--> statement-breakpoint
DROP TABLE `wallet_transaction_allocations`;--> statement-breakpoint
ALTER TABLE `__new_wallet_transaction_allocations` RENAME TO `wallet_transaction_allocations`;--> statement-breakpoint
CREATE INDEX `wallet_allocations_debit_idx` ON `wallet_transaction_allocations` (`debit_transaction_id`);--> statement-breakpoint
CREATE INDEX `wallet_allocations_credit_lot_idx` ON `wallet_transaction_allocations` (`credit_lot_id`);--> statement-breakpoint
CREATE TABLE `__new_wallet_transactions` (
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
INSERT INTO `__new_wallet_transactions`("id", "wallet_id", "order_id", "telegram_user_id", "balance_type", "amount", "source_type", "source_id", "description", "idempotency_key", "actor_telegram_user_id", "metadata", "created_at") SELECT "id", "wallet_id", "order_id", "telegram_user_id", "balance_type", "amount", "source_type", "source_id", "description", "idempotency_key", "actor_telegram_user_id", "metadata", "created_at" FROM `wallet_transactions`;--> statement-breakpoint
DROP TABLE `wallet_transactions`;--> statement-breakpoint
ALTER TABLE `__new_wallet_transactions` RENAME TO `wallet_transactions`;--> statement-breakpoint
CREATE UNIQUE INDEX `wallet_transactions_idempotency_unique` ON `wallet_transactions` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_wallet_date_idx` ON `wallet_transactions` (`wallet_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_user_date_idx` ON `wallet_transactions` (`telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_order_idx` ON `wallet_transactions` (`order_id`);--> statement-breakpoint
CREATE INDEX `wallet_transactions_source_idx` ON `wallet_transactions` (`source_type`,`source_id`);--> statement-breakpoint
CREATE TABLE `__new_wallets` (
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
INSERT INTO `__new_wallets`("id", "telegram_user_id", "currency", "gift_balance", "refund_balance", "purchased_balance", "status", "created_at", "updated_at") SELECT "id", "telegram_user_id", "currency", "gift_balance", "refund_balance", "purchased_balance", "status", "created_at", "updated_at" FROM `wallets`;--> statement-breakpoint
DROP TABLE `wallets`;--> statement-breakpoint
ALTER TABLE `__new_wallets` RENAME TO `wallets`;--> statement-breakpoint
CREATE UNIQUE INDEX `wallets_user_currency_unique` ON `wallets` (`telegram_user_id`,`currency`);--> statement-breakpoint
CREATE INDEX `wallets_user_idx` ON `wallets` (`telegram_user_id`);--> statement-breakpoint
CREATE TABLE `__new_telegram_stars_pricing` (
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
INSERT INTO `__new_telegram_stars_pricing`("id", "currency_code", "pricing_unit", "purchase_price", "fixed_order_fee", "fixed_order_fee_currency_code", "min_quantity", "max_quantity", "rounding_mode", "is_active", "created_at", "updated_at") SELECT "id", "currency_code", "pricing_unit", "purchase_price", "fixed_order_fee", "fixed_order_fee_currency_code", "min_quantity", "max_quantity", "rounding_mode", "is_active", "created_at", "updated_at" FROM `telegram_stars_pricing`;--> statement-breakpoint
DROP TABLE `telegram_stars_pricing`;--> statement-breakpoint
ALTER TABLE `__new_telegram_stars_pricing` RENAME TO `telegram_stars_pricing`;--> statement-breakpoint
CREATE TABLE `__new_telegram_stars_pricing_tiers` (
	`id` text PRIMARY KEY NOT NULL,
	`min_quantity` integer NOT NULL,
	`max_quantity` integer NOT NULL,
	`profit_percent` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_telegram_stars_pricing_tiers`("id", "min_quantity", "max_quantity", "profit_percent", "is_active", "created_at", "updated_at") SELECT "id", "min_quantity", "max_quantity", "profit_percent", "is_active", "created_at", "updated_at" FROM `telegram_stars_pricing_tiers`;--> statement-breakpoint
DROP TABLE `telegram_stars_pricing_tiers`;--> statement-breakpoint
ALTER TABLE `__new_telegram_stars_pricing_tiers` RENAME TO `telegram_stars_pricing_tiers`;--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_stars_pricing_tiers_min_quantity_unique` ON `telegram_stars_pricing_tiers` (`min_quantity`);--> statement-breakpoint
CREATE TABLE `__new_order_receipt_tokens` (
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
INSERT INTO `__new_order_receipt_tokens`("id", "token_hash", "order_id", "payment_id", "telegram_user_id", "expires_at", "used_at", "revoked_at", "created_at") SELECT "id", "token_hash", "order_id", "payment_id", "telegram_user_id", "expires_at", "used_at", "revoked_at", "created_at" FROM `order_receipt_tokens`;--> statement-breakpoint
DROP TABLE `order_receipt_tokens`;--> statement-breakpoint
ALTER TABLE `__new_order_receipt_tokens` RENAME TO `order_receipt_tokens`;--> statement-breakpoint
CREATE UNIQUE INDEX `order_receipt_tokens_hash_unique` ON `order_receipt_tokens` (`token_hash`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_order_idx` ON `order_receipt_tokens` (`order_id`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_payment_idx` ON `order_receipt_tokens` (`payment_id`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_user_idx` ON `order_receipt_tokens` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `order_receipt_tokens_expiry_idx` ON `order_receipt_tokens` (`expires_at`);--> statement-breakpoint
CREATE TABLE `__new_telegram_bot_pending_receipts` (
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
INSERT INTO `__new_telegram_bot_pending_receipts`("id", "receipt_token_id", "payment_id", "order_id", "telegram_user_id", "expires_at", "created_at") SELECT "id", "receipt_token_id", "payment_id", "order_id", "telegram_user_id", "expires_at", "created_at" FROM `telegram_bot_pending_receipts`;--> statement-breakpoint
DROP TABLE `telegram_bot_pending_receipts`;--> statement-breakpoint
ALTER TABLE `__new_telegram_bot_pending_receipts` RENAME TO `telegram_bot_pending_receipts`;--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_bot_pending_receipts_token_unique` ON `telegram_bot_pending_receipts` (`receipt_token_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `telegram_bot_pending_receipts_user_unique` ON `telegram_bot_pending_receipts` (`telegram_user_id`);--> statement-breakpoint
CREATE INDEX `telegram_bot_pending_receipts_expiry_idx` ON `telegram_bot_pending_receipts` (`expires_at`);--> statement-breakpoint
CREATE INDEX `telegram_bot_pending_receipts_payment_idx` ON `telegram_bot_pending_receipts` (`payment_id`);--> statement-breakpoint
CREATE TABLE `__new_user_notifications` (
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
INSERT INTO `__new_user_notifications`("id", "recipient_telegram_user_id", "order_id", "notification_type", "title", "body", "payload", "read_at", "created_at") SELECT "id", "recipient_telegram_user_id", "order_id", "notification_type", "title", "body", "payload", "read_at", "created_at" FROM `user_notifications`;--> statement-breakpoint
DROP TABLE `user_notifications`;--> statement-breakpoint
ALTER TABLE `__new_user_notifications` RENAME TO `user_notifications`;--> statement-breakpoint
CREATE INDEX `user_notifications_recipient_date_idx` ON `user_notifications` (`recipient_telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `user_notifications_order_idx` ON `user_notifications` (`order_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `__new_notification_outbox` (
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
INSERT INTO `__new_notification_outbox`("id", "user_notification_id", "recipient_telegram_user_id", "channel", "dedupe_key", "payload", "status", "attempt_count", "max_attempts", "next_attempt_at", "locked_at", "sent_at", "last_error", "created_at", "updated_at") SELECT "id", "user_notification_id", "recipient_telegram_user_id", "channel", "dedupe_key", "payload", "status", "attempt_count", "max_attempts", "next_attempt_at", "locked_at", "sent_at", "last_error", "created_at", "updated_at" FROM `notification_outbox`;--> statement-breakpoint
DROP TABLE `notification_outbox`;--> statement-breakpoint
ALTER TABLE `__new_notification_outbox` RENAME TO `notification_outbox`;--> statement-breakpoint
CREATE UNIQUE INDEX `notification_outbox_dedupe_unique` ON `notification_outbox` (`dedupe_key`);--> statement-breakpoint
CREATE INDEX `notification_outbox_retry_idx` ON `notification_outbox` (`status`,`next_attempt_at`);--> statement-breakpoint
CREATE INDEX `notification_outbox_order_recipient_idx` ON `notification_outbox` (`recipient_telegram_user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `__new_stars_ledger` (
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
INSERT INTO `__new_stars_ledger`("id", "telegram_user_id", "event_type", "stars_delta", "source_order_id", "source_order_item_id", "idempotency_key", "metadata", "created_at") SELECT "id", "telegram_user_id", "event_type", "stars_delta", "source_order_id", "source_order_item_id", "idempotency_key", "metadata", "created_at" FROM `stars_ledger`;--> statement-breakpoint
DROP TABLE `stars_ledger`;--> statement-breakpoint
ALTER TABLE `__new_stars_ledger` RENAME TO `stars_ledger`;--> statement-breakpoint
CREATE UNIQUE INDEX `stars_ledger_idempotency_unique` ON `stars_ledger` (`idempotency_key`);--> statement-breakpoint
CREATE INDEX `stars_ledger_user_date_idx` ON `stars_ledger` (`telegram_user_id`,`created_at`);