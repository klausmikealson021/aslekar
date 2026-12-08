
ALTER TABLE `telegram_miniapp_users` ADD `public_id` text;
--> statement-breakpoint

UPDATE `telegram_miniapp_users`
SET `public_id` = 'ON-' || upper(hex(randomblob(5)))
WHERE `public_id` IS NULL;
--> statement-breakpoint

CREATE UNIQUE INDEX `telegram_miniapp_users_public_id_unique`
ON `telegram_miniapp_users` (`public_id`);
