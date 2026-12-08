CREATE UNIQUE INDEX `gift_models_telegram_gift_id_unique` ON `gift_models` (`telegram_gift_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `gift_models_slug_unique` ON `gift_models` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `gift_versions_model_version_unique` ON `gift_versions` (`gift_model_id`,`version_number`);