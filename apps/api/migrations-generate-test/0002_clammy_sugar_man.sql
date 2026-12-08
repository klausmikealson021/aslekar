CREATE TABLE `telegram_miniapp_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`telegram_user_id` text NOT NULL,
	`auth_date` integer,
	`can_send_after` integer,
	`query_id` text,
	`start_param` text,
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
	`first_name` text,
	`last_name` text,
	`username` text,
	`language_code` text,
	`photo_url` text,
	`is_bot` integer,
	`is_premium` integer,
	`added_to_attachment_menu` integer,
	`allows_write_to_pm` integer,
	`first_seen_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	`profile_updated_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
