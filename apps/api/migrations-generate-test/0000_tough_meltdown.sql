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
