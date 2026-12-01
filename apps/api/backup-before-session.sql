PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		name       TEXT UNIQUE,
		applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(1,'0000_tough_meltdown.sql','2026-11-29 17:41:55');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(2,'0001_thin_mystique.sql','2026-11-29 17:41:56');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(3,'0002_clammy_sugar_man.sql','2026-11-29 17:41:58');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(4,'0003_sweet_stingray.sql','2026-11-29 17:41:58');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(5,'0004_fair_spectrum.sql','2026-11-29 23:36:34');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(6,'0005_fixed_lily_hollister.sql','2026-11-30 13:22:46');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(7,'0006_classy_forgotten_one.sql','2026-11-30 17:25:35');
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
CREATE TABLE `telegram_account_usernames` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`telegram_user_id` text NOT NULL,
	`username` text NOT NULL,
	`display_name` text,
	`recorded_at` integer NOT NULL,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_accounts`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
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
INSERT INTO "telegram_accounts" ("telegram_user_id","display_name","username","account_type","connection_type","status","description","created_at","updated_at") VALUES('6006974147','klaus mikealson','mr_ebiko','owner',NULL,'active',NULL,1796075244130,1796075244130);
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
	`created_at` integer NOT NULL, `chat_join_request_query_id` text,
	FOREIGN KEY (`telegram_user_id`) REFERENCES `telegram_miniapp_users`(`telegram_user_id`) ON UPDATE no action ON DELETE no action
);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('94de1c59-cf2b-46fd-aa6c-4e7223ee174c','5149996157',1795975480,NULL,'AAF9tPYyAgAAAH209jKV6pqD',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795976557039,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('b8ed4bee-3967-4ab5-b2e1-602c8d88f39d','5149996157',1795975480,NULL,'AAF9tPYyAgAAAH209jKV6pqD',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795978418842,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('74f6631e-25e2-4d7e-8285-8d448a5f6ced','6214019896',1795978712,NULL,'AAE4a2JyAgAAADhrYnJIRaCN',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795978722323,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('5e071350-265a-4b05-8dc8-1332f3d7cab6','6214019896',1795978712,NULL,'AAE4a2JyAgAAADhrYnJIRaCN',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795978947926,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('8f82ebdf-caac-45c9-a5d2-2703e9f51ea7','6214019896',1795978962,NULL,'AAE4a2JyAgAAADhrYnI7SgIP',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795978968618,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('aa72de83-d518-4da0-b46f-d2a1433dc4f0','6214019896',1795979197,NULL,'AAE4a2JyAgAAADhrYnJES--7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795979210601,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('3f11cb4d-0719-4884-a97e-7ab252e8f657','6006974147',1795979220,NULL,'AAHDJgtmAgAAAMMmC2Z2oowF',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795979238759,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('c972c38d-d8ea-4ad6-a961-0adf1734046f','6214019896',1795979197,NULL,'AAE4a2JyAgAAADhrYnJES--7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795980106902,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('85db65c0-4d5e-4211-af1f-e8fdc8521603','6214019896',1795979197,NULL,'AAE4a2JyAgAAADhrYnJES--7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795980117793,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('6cd85f3e-9180-40c3-89bf-2ada4fa1b1b7','6214019896',1795979197,NULL,'AAE4a2JyAgAAADhrYnJES--7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795980206367,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('1be9d06f-d40e-4d16-ab50-69ccfb6fd62b','6214019896',1795979197,NULL,'AAE4a2JyAgAAADhrYnJES--7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795980249873,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('848d05b9-f656-4eb2-96b9-3c78512052fa','5149996157',1795991125,NULL,'AAF9tPYyAgAAAH209jK6SI5x',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795991129859,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('65044e6f-f0ac-460f-8c5d-3ed7c6700440','5149996157',1795991125,NULL,'AAF9tPYyAgAAAH209jK6SI5x',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795992046498,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('a9be74fe-5c39-4fef-9b79-12981ae46c38','5149996157',1795998128,NULL,'AAF9tPYyAgAAAH209jLiSj_f',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1795998131588,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('ef8dc7ab-f36d-42b7-9dd5-f364335a951b','5149996157',1796031329,NULL,'AAF9tPYyAgAAAH209jJTya5k',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796031333247,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('3f8a74fe-0515-49b8-8e43-01c724eedc50','6006974147',1796031629,NULL,'AAHDJgtmAgAAAMMmC2a3Yntk',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796031631983,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('75851486-eb3d-4df2-8243-10bfb3cde92e','6006974147',1796031629,NULL,'AAHDJgtmAgAAAMMmC2a3Yntk',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796031692270,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('deb9f069-a092-4554-aa21-5c11a62db0f8','6006974147',1796031629,NULL,'AAHDJgtmAgAAAMMmC2a3Yntk',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796031699915,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('272c6dc0-322f-4558-9f2c-6e0a86ddc9ed','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053800006,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d921ad7a-a12f-4458-8b9c-4b93364b1317','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053807049,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('1ed3f617-7ece-4823-8c85-0dfcf7ff3058','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053854799,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d84ab2f9-317c-4bb9-9989-7cfe145400c1','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053872738,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('72a44a6b-e92b-49e3-afba-5a4cbc5c73c4','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053915116,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('ae017889-8be2-4253-8fd6-e63e309e73c4','6214019896',1796053985,NULL,'AAE4a2JyAgAAADhrYnIFVjWE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053990079,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('5c422713-5f09-47f4-a6a1-b891aeb52802','6214019896',1796053985,NULL,'AAE4a2JyAgAAADhrYnIFVjWE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796053996038,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('06a623eb-577a-4e50-a962-50937dd06e11','6214019896',1796053985,NULL,'AAE4a2JyAgAAADhrYnIFVjWE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055176815,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('60de9cdd-b4c5-44c7-85e9-371f2bf65653','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055179206,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('11486180-f727-42a0-8782-4981e7f3422a','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055181815,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('3e31ea96-fc4d-4ed8-8748-db5ebabba676','6214019896',1796053985,NULL,'AAE4a2JyAgAAADhrYnIFVjWE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055184335,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('21299759-d670-4d46-8307-155c7724afd3','6214019896',1796053985,NULL,'AAE4a2JyAgAAADhrYnIFVjWE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055187762,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('db40dc3a-082b-486d-9da9-8a665c8038b0','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055192175,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('c958d00e-634a-421a-bce4-740571571e59','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055203520,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('26c61721-3b79-4e1b-b412-00e0655194ba','6214019896',1796053985,NULL,'AAE4a2JyAgAAADhrYnIFVjWE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055208602,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('28b2ad7a-3327-4493-a2c5-2b8bf12c9b05','5149996157',1796053796,NULL,'AAF9tPYyAgAAAH209jJhQ2gV',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055216289,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('208d5bba-f48f-4497-ab42-cd6260cf11b4','5149996157',1796055230,NULL,'AAF9tPYyAgAAAH209jLGSlUC',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055233673,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f0670011-9005-4bf3-acca-e7a7cefeb236','5149996157',1796055230,NULL,'AAF9tPYyAgAAAH209jLGSlUC',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055241254,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('656be70d-894d-42f3-bd6c-0e53456f68fc','6214019896',1796055269,NULL,'AAE4a2JyAgAAADhrYnIK80zR',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055272503,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('1ad68733-2b04-47a4-9f06-d6717afc1fd4','6006974147',1796055281,NULL,'AAHDJgtmAgAAAMMmC2ZkPyDI',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055285296,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d737df45-36a6-4048-8c8b-01e229a5aa3e','6214019896',1796055269,NULL,'AAE4a2JyAgAAADhrYnIK80zR',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055318727,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d7a71bda-eef9-40da-84c5-01dbf8476946','6006974147',1796055281,NULL,'AAHDJgtmAgAAAMMmC2ZkPyDI',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796055320902,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('39f42e8b-5cfb-4624-a91a-6cd4c1f2b486','5149996157',1796055230,NULL,'AAF9tPYyAgAAAH209jLGSlUC',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796056010219,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('a37c8fa0-6390-4182-a3bd-5d508fc7aa15','5149996157',1796055230,NULL,'AAF9tPYyAgAAAH209jLGSlUC',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796056013165,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('80b1bbfe-91f4-4cba-aae7-048cbd314673','5149996157',1796055230,NULL,'AAF9tPYyAgAAAH209jLGSlUC',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796056017585,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f63a5183-b492-4b14-8959-49a9e8c7848e','5149996157',1796056033,NULL,'AAF9tPYyAgAAAH209jLjagne',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796056037478,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('4d4e4fb1-0d43-4cd5-b40f-4246b8c8c6af','5149996157',1796056033,NULL,'AAF9tPYyAgAAAH209jLjagne',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796056040168,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('c0c0cf05-9637-4afc-8fd7-353f980e41c9','5149996157',1796062494,NULL,'AAF9tPYyAgAAAH209jK8BGY1',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062498610,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('27373fb0-a6a9-4d5f-af0e-fd78ef7734dd','5149996157',1796062494,NULL,'AAF9tPYyAgAAAH209jK8BGY1',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062501992,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('2a471aa4-44db-4ed4-9bce-68defcaa074f','6214019896',1796062550,NULL,'AAE4a2JyAgAAADhrYnJGnlF7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062553229,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d9a99978-4f0c-4efb-9bb2-04128f5bd344','6214019896',1796062550,NULL,'AAE4a2JyAgAAADhrYnJGnlF7',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062559611,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('36f86080-a557-4109-939f-b3c62896c8bc','6006974147',1796062606,NULL,'AAHDJgtmAgAAAMMmC2ZeL474',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062609034,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('2323ac02-93bf-46f9-a953-03ee16440c03','6006974147',1796062606,NULL,'AAHDJgtmAgAAAMMmC2ZeL474',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062611367,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d1f27af7-adec-429a-891d-97387bac51dc','6006974147',1796062617,NULL,'AAHDJgtmAgAAAMMmC2YV5wEv',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062620574,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('9443b860-599a-4a0a-97b4-215bdeb621e1','6006974147',1796062617,NULL,'AAHDJgtmAgAAAMMmC2YV5wEv',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062622735,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('e0b5a34e-78ec-475d-95fe-8ef6d8c2c83d','6006974147',1796062628,NULL,'AAHDJgtmAgAAAMMmC2aX6odD',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062630870,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('401d303d-7041-444c-916d-0952b1f7c5bb','6006974147',1796062628,NULL,'AAHDJgtmAgAAAMMmC2aX6odD',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796062635254,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('7d7ee10d-b61c-4f76-a9d3-0143e35be0c4','5149996157',1796062494,NULL,'AAF9tPYyAgAAAH209jK8BGY1',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796063760796,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('12e1fc1e-a18a-4257-9e1d-8c31efb39fbf','5149996157',1796062494,NULL,'AAF9tPYyAgAAAH209jK8BGY1',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796064618667,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('4257e46e-f47a-4fbf-adba-77c23535965a','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796064641636,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('8b4b99b4-4c5a-4fbf-baac-ea66dd02265b','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796064645804,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('186b8516-b002-420d-86e6-8d591583d629','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796065413953,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('85012acf-0552-4f2b-ad13-a2305d8e3515','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796065448554,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('90d1fb09-7d4b-4a3e-86c2-cd9c46c00864','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796065458835,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f527598f-4338-4ec3-ba13-e6d45dd42c25','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796065460777,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('4e0c711e-c3ec-412f-a539-ece5574c99ae','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796065531434,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('4b8ffbf4-0cde-4cb6-8ace-5f62f2102450','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796066922874,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('349b0ab8-d642-49dc-b41e-c7347386d64a','5149996157',1796064637,NULL,'AAF9tPYyAgAAAH209jLccDot',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796066930084,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f6d5b418-45f5-48ca-97f2-6a870adc36ed','5149996157',1796066967,NULL,'AAF9tPYyAgAAAH209jKy5QpS',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796066974269,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('be74f45c-c899-40c1-95e0-0b1a6fa7c5f2','5149996157',1796066967,NULL,'AAF9tPYyAgAAAH209jKy5QpS',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796068335495,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('fe4d3648-30c3-4881-886d-bc2a32da3ee7','5149996157',1796066967,NULL,'AAF9tPYyAgAAAH209jKy5QpS',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796068724626,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('e1c573e1-2fc7-472b-b10c-53903ee76f06','5149996157',1796066967,NULL,'AAF9tPYyAgAAAH209jKy5QpS',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796068726980,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('926f7e99-c0e2-4f59-b009-bcc6b7b8e121','5149996157',1796066967,NULL,'AAF9tPYyAgAAAH209jKy5QpS',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796068732088,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('8d5ee4ea-8248-4568-b7a2-8101702c75aa','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796068772223,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('31b23223-6e6f-4fca-ad4e-1bac50beb658','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796068775017,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('123e6b17-894b-45d3-baec-85f48fe4b8b8','6214019896',1796069359,NULL,'AAE4a2JyAgAAADhrYnJc2_PE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069364664,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('c04339b9-b8de-42d3-9105-f49ec278fed1','6214019896',1796069359,NULL,'AAE4a2JyAgAAADhrYnJc2_PE',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069370219,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('4a95ddb4-c321-4da7-bdcd-2deb0f759ef5','6214019896',1796069532,NULL,'AAE4a2JyAgAAADhrYnI1dmmf',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069536608,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f2b2193b-c749-4ee7-ad48-f72c3d7a3cf2','6214019896',1796069532,NULL,'AAE4a2JyAgAAADhrYnI1dmmf',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069544317,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('010cefe2-3639-412b-8a4e-2402de8a75a3','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069589234,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('cdb040c0-68c8-4c5d-ae20-60e6e7b58ca9','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069842413,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('44cac688-4b08-470c-a9b1-36274b6d09da','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069847577,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('9c16b3a0-3717-4a12-8668-202db1cae0b8','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069850345,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('fb753e16-52a5-4829-9aac-4a272013c1a6','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796069867984,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('98874f55-84c0-45ab-8396-fa3d6a873bf2','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796070515077,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f9849c07-f1a7-4866-8992-3680599e02a4','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796070519046,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('2a81ba8b-df76-4c51-9ffa-4e1b1ddfd23b','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071447768,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('c2451a06-a8dd-41e4-9327-29dc41bf552a','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071449841,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f02c0ef3-ba3a-46e1-8aa7-0e8848df9f11','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071457004,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('5773d688-5161-49a5-810e-d77a4742db63','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071460656,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('271a5a2b-316d-435e-b359-6e697ab8eff2','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071464097,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('4e3f7b54-aadb-4a15-b705-008e82dfbb11','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071476089,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('698873be-8ad5-40fa-baec-ade8a8a8e49a','5149996157',1796068764,NULL,'AAF9tPYyAgAAAH209jIZh6cH',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071480070,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('0413018e-3035-4d5d-9a9b-16bb8558df7e','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071990964,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('c409e3e5-6c47-47ed-94b1-a9d9133cca86','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071994222,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('ecf2e4cf-97f7-445e-963d-ab99279e5560','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796071999262,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('dd728f82-84e6-43be-8472-e440351b74c8','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796072038886,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('24abf91b-7bed-49ad-827f-9f93683a60b7','6214019896',1796069586,NULL,'AAE4a2JyAgAAADhrYnJRXPSd',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796072043896,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('e1dfb3d3-c660-4f72-b144-b536dcf991ca','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074509540,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('0af0f014-a1c6-427b-b9ff-8309c6868e94','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074512522,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('b42f20fd-c6a0-4867-8c26-6473f746f2d6','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074522472,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('e144ac0b-9513-4f59-8b5f-1f5c4b9e7d0c','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074526314,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('32586bad-f622-4bf0-b0fb-adc460e161d9','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074530454,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('12848b70-737c-445b-8f2a-540b8f56362d','6214019896',1796074548,NULL,'AAE4a2JyAgAAADhrYnJTYenF',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074552998,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('ad089778-8be3-4f30-bff7-7f279d24272d','6214019896',1796074548,NULL,'AAE4a2JyAgAAADhrYnJTYenF',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074556246,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('23a7a3d4-704b-436b-84d3-6fa87198a2a1','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074567140,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('8e794ccc-275b-4142-933d-00943a4c3edb','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074569932,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('b9dd835c-d367-4bd1-b56a-404ad8bfc776','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074572399,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d91ada2a-6eea-454a-aacd-7d6fb8aed394','5149996157',1796074605,NULL,'AAF9tPYyAgAAAH209jIpVnql',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074609456,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('dfebdf45-3f31-4434-b97b-150c7054b8d2','5149996157',1796074605,NULL,'AAF9tPYyAgAAAH209jIpVnql',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796074614365,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('23cb9dba-1fa3-422f-86b2-accc8bde1f1d','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796075763275,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('d471176c-d03d-44bb-9e89-04f685bc5d9b','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796075765754,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('03118d66-c357-43d4-89e6-c067ba89e746','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076783069,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('f41f0cd9-feb8-4002-bfa1-9d4fa27b5114','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076786030,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('6dc5b897-9fd5-48a6-8ad9-5de56ff31f54','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076791177,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('fc4e413d-c2b6-4057-ae77-fb16dc25d3df','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076794737,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('3c0561df-bba7-4ca5-8621-4593eb8b4268','6006974147',1796074504,NULL,'AAHDJgtmAgAAAMMmC2YSgf99',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076797083,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('a18462dd-76a9-4245-a2f9-df7701481222','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076817662,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('fd101f5c-bda8-4091-be2e-91a5c6e62c0b','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796076821457,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('22162136-10ee-4f94-b953-d02e54aa9561','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796077151290,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('9af3aaa4-113f-4840-a9eb-617170d9a2c2','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796077374764,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('aaa2b8b5-48da-4751-b8bc-12b625a26257','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796077375719,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('336fced0-0948-4103-80fe-c614fe28c73c','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796077412403,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('481db3e6-d94a-40c5-a19c-56ab820f3987','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796078556819,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('226dfbcf-b81f-406e-a9cb-70e936bb23e9','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796078560778,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('a10b2644-357e-4462-b36b-a08b0f07ef56','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796078664294,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('5bba9185-293b-4a16-ac35-aef4d3d4863d','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796078666664,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('adfff1b3-3398-4b3c-a234-a807889d5bb4','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796078689920,NULL);
INSERT INTO "telegram_miniapp_sessions" ("id","telegram_user_id","auth_date","can_send_after","query_id","start_param","launch_chat_type","chat_instance","chat_id","chat_type","chat_title","chat_username","chat_photo_url","receiver_id","receiver_first_name","receiver_last_name","receiver_username","receiver_language_code","receiver_is_bot","receiver_is_premium","receiver_photo_url","platform","telegram_version","miniapp_version","color_scheme","theme_params","viewport_data","safe_area_data","device_capabilities","launch_context","created_at","chat_join_request_query_id") VALUES('a45185b8-1720-4b1c-8ef8-1713f5c50e4f','5149996157',1796076814,NULL,'AAF9tPYyAgAAAH209jIMXCdb',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1796079884640,NULL);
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
, `public_id` text, `profile_header_image` text);
INSERT INTO "telegram_miniapp_users" ("telegram_user_id","first_name","last_name","username","language_code","photo_url","is_bot","is_premium","added_to_attachment_menu","allows_write_to_pm","first_seen_at","last_seen_at","profile_updated_at","created_at","updated_at","public_id","profile_header_image") VALUES('5149996157','̭͙̖̱̬͖͓̻̣̪̭͙̖̱̬͖͓̻̣̪̭͙̖𝗞𝗟𝗔𝗨𝗦⚜️ᴼᴺ','🌑','mikealson_og','en','https://t.me/i/userpic/320/jYrR3pvMDPsi74wNGe2kOhkmE4nkoN6vCNnTXut2GOIY7djN1I2hmR2Edk8j8Yvi.svg',0,1,0,1,1795976557039,1796079884640,1796079884640,1795976557039,1796079884640,'ON-434AFEA217','10.webp');
INSERT INTO "telegram_miniapp_users" ("telegram_user_id","first_name","last_name","username","language_code","photo_url","is_bot","is_premium","added_to_attachment_menu","allows_write_to_pm","first_seen_at","last_seen_at","profile_updated_at","created_at","updated_at","public_id","profile_header_image") VALUES('6214019896','klaus','','land_Mordor','en','https://t.me/i/userpic/320/3Lwy7GOnn0ZS-aw6w-EHbaPmelcPJIKp0RNE2E9CUS9hGA9nNoZsy-9s6hCGuiDp.svg',0,0,0,1,1795978722323,1796074556246,1796074556246,1795978722323,1796074556246,'ON-3390E05151','5.webp');
INSERT INTO "telegram_miniapp_users" ("telegram_user_id","first_name","last_name","username","language_code","photo_url","is_bot","is_premium","added_to_attachment_menu","allows_write_to_pm","first_seen_at","last_seen_at","profile_updated_at","created_at","updated_at","public_id","profile_header_image") VALUES('6006974147','YOYOY','','mr_ebiko','en','https://t.me/i/userpic/320/Y1bsMTNers4PhuZE6xbkhXlXsYSzBcpjrIRiKK5tOigs6JvQB--gykUzs903V7LP.svg',0,0,0,1,1795979238759,1796076797083,1796076797083,1795979238759,1796076797083,'ON-0C73A9EEF2','3.webp');
CREATE TABLE `currencies` (
	`code` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`symbol` text,
	`decimal_places` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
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
CREATE TABLE `exchange_rates` (
	`id` text PRIMARY KEY NOT NULL,
	`base_currency_code` text NOT NULL,
	`quote_currency_code` text NOT NULL,
	`rate_value` integer NOT NULL,
	`rate_scale` integer DEFAULT 1000000000 NOT NULL,
	`source_id` text NOT NULL,
	`is_manual` integer DEFAULT false NOT NULL,
	`is_selected` integer DEFAULT false NOT NULL,
	`fetched_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`base_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`quote_currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`source_id`) REFERENCES `exchange_rate_sources`(`id`) ON UPDATE no action ON DELETE no action
);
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
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`order_number` text NOT NULL,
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
CREATE TABLE `ordinary_gift_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`gift_model_id` text NOT NULL,
	`profit_stars` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gift_model_id`) REFERENCES `gift_models`(`id`) ON UPDATE no action ON DELETE no action
);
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
CREATE TABLE `telegram_stars_pricing` (
	`id` text PRIMARY KEY NOT NULL,
	`currency_code` text DEFAULT 'USD' NOT NULL,
	`pricing_unit` integer DEFAULT 100 NOT NULL,
	`purchase_price` integer NOT NULL,
	`profit_amount` integer NOT NULL,
	`min_quantity` integer DEFAULT 100 NOT NULL,
	`max_quantity` integer DEFAULT 10000000 NOT NULL,
	`rounding_mode` text DEFAULT 'ceil' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`currency_code`) REFERENCES `currencies`(`code`) ON UPDATE no action ON DELETE no action
);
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
CREATE TABLE `wallet_transaction_allocations` (
	`id` text PRIMARY KEY NOT NULL,
	`debit_transaction_id` text NOT NULL,
	`credit_lot_id` text NOT NULL,
	`amount` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`debit_transaction_id`) REFERENCES `wallet_transactions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`credit_lot_id`) REFERENCES `wallet_credit_lots`(`id`) ON UPDATE no action ON DELETE no action
);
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
DELETE FROM sqlite_sequence;
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('d1_migrations',7);
CREATE UNIQUE INDEX `gift_models_telegram_gift_id_unique` ON `gift_models` (`telegram_gift_id`);
CREATE UNIQUE INDEX `gift_models_slug_unique` ON `gift_models` (`slug`);
CREATE UNIQUE INDEX `gift_versions_model_version_unique` ON `gift_versions` (`gift_model_id`,`version_number`);
CREATE INDEX `telegram_miniapp_sessions_user_idx` ON `telegram_miniapp_sessions` (`telegram_user_id`);
CREATE INDEX `telegram_miniapp_sessions_auth_date_idx` ON `telegram_miniapp_sessions` (`auth_date`);
CREATE INDEX `telegram_miniapp_user_data_user_idx` ON `telegram_miniapp_user_data` (`telegram_user_id`);
CREATE INDEX `telegram_miniapp_user_data_key_idx` ON `telegram_miniapp_user_data` (`telegram_user_id`,`data_key`);
CREATE UNIQUE INDEX `exchange_rate_sources_source_key_unique` ON `exchange_rate_sources` (`source_key`);
CREATE INDEX `exchange_rate_sources_active_idx` ON `exchange_rate_sources` (`is_active`,`priority`);
CREATE INDEX `exchange_rate_update_logs_date_idx` ON `exchange_rate_update_logs` (`started_at`);
CREATE INDEX `exchange_rate_update_logs_status_idx` ON `exchange_rate_update_logs` (`status`);
CREATE INDEX `exchange_rates_pair_date_idx` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`fetched_at`);
CREATE INDEX `exchange_rates_selected_idx` ON `exchange_rates` (`base_currency_code`,`quote_currency_code`,`is_selected`);
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);
CREATE INDEX `order_items_product_idx` ON `order_items` (`product_type`,`product_ref_id`);
CREATE INDEX `order_status_history_order_idx` ON `order_status_history` (`order_id`,`created_at`);
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);
CREATE INDEX `orders_user_date_idx` ON `orders` (`telegram_user_id`,`created_at`);
CREATE INDEX `orders_status_date_idx` ON `orders` (`status`,`created_at`);
CREATE INDEX `orders_number_idx` ON `orders` (`order_number`);
CREATE UNIQUE INDEX `ordinary_gift_pricing_model_unique` ON `ordinary_gift_pricing` (`gift_model_id`);
CREATE INDEX `ordinary_gift_pricing_active_idx` ON `ordinary_gift_pricing` (`is_active`);
CREATE INDEX `payment_events_payment_idx` ON `payment_events` (`payment_id`,`created_at`);
CREATE INDEX `payments_order_idx` ON `payments` (`order_id`);
CREATE UNIQUE INDEX `payments_wallet_transaction_unique` ON `payments` (`wallet_transaction_id`);
CREATE INDEX `payments_user_date_idx` ON `payments` (`telegram_user_id`,`created_at`);
CREATE INDEX `payments_status_idx` ON `payments` (`status`);
CREATE INDEX `payments_external_reference_idx` ON `payments` (`external_reference`);
CREATE UNIQUE INDEX `premium_duration_unique` ON `premium_pricing` (`duration_months`);
CREATE INDEX `pricing_run_logs_run_idx` ON `pricing_run_logs` (`pricing_run_id`);
CREATE INDEX `pricing_run_logs_product_idx` ON `pricing_run_logs` (`product_type`,`product_ref_id`);
CREATE INDEX `pricing_runs_date_idx` ON `pricing_runs` (`started_at`);
CREATE INDEX `pricing_runs_status_idx` ON `pricing_runs` (`status`);
CREATE INDEX `product_price_history_product_idx` ON `product_price_history` (`product_type`,`product_ref_id`,`created_at`);
CREATE INDEX `product_price_history_currency_idx` ON `product_price_history` (`quote_currency_code`,`created_at`);
CREATE UNIQUE INDEX `product_price_quotes_unique` ON `product_price_quotes` (`product_type`,`product_ref_id`,`variant_key`,`quote_currency_code`);
CREATE INDEX `product_price_quotes_status_idx` ON `product_price_quotes` (`status`);
CREATE INDEX `product_price_quotes_product_idx` ON `product_price_quotes` (`product_type`,`product_ref_id`);
CREATE INDEX `refunds_order_idx` ON `refunds` (`order_id`);
CREATE INDEX `refunds_payment_idx` ON `refunds` (`payment_id`);
CREATE INDEX `refunds_user_date_idx` ON `refunds` (`telegram_user_id`,`created_at`);
CREATE UNIQUE INDEX `refunds_wallet_transaction_unique` ON `refunds` (`wallet_transaction_id`);
CREATE INDEX `refunds_status_idx` ON `refunds` (`status`);
CREATE UNIQUE INDEX `wallet_credit_lots_transaction_unique` ON `wallet_credit_lots` (`credit_transaction_id`);
CREATE INDEX `wallet_credit_lots_wallet_idx` ON `wallet_credit_lots` (`wallet_id`);
CREATE INDEX `wallet_credit_lots_expiration_idx` ON `wallet_credit_lots` (`expires_at`);
CREATE INDEX `wallet_allocations_debit_idx` ON `wallet_transaction_allocations` (`debit_transaction_id`);
CREATE INDEX `wallet_allocations_credit_lot_idx` ON `wallet_transaction_allocations` (`credit_lot_id`);
CREATE UNIQUE INDEX `wallet_transactions_idempotency_unique` ON `wallet_transactions` (`idempotency_key`);
CREATE INDEX `wallet_transactions_wallet_date_idx` ON `wallet_transactions` (`wallet_id`,`created_at`);
CREATE INDEX `wallet_transactions_user_date_idx` ON `wallet_transactions` (`telegram_user_id`,`created_at`);
CREATE INDEX `wallet_transactions_order_idx` ON `wallet_transactions` (`order_id`);
CREATE INDEX `wallet_transactions_source_idx` ON `wallet_transactions` (`source_type`,`source_id`);
CREATE UNIQUE INDEX `wallets_user_currency_unique` ON `wallets` (`telegram_user_id`,`currency`);
CREATE INDEX `wallets_user_idx` ON `wallets` (`telegram_user_id`);
CREATE UNIQUE INDEX `telegram_miniapp_users_public_id_unique`
ON `telegram_miniapp_users` (`public_id`);
