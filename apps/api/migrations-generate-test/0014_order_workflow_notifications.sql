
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
  FOREIGN KEY (`recipient_telegram_user_id`)
    REFERENCES `telegram_miniapp_users`(`telegram_user_id`),
  FOREIGN KEY (`order_id`)
    REFERENCES `orders`(`id`)
);

--> statement-breakpoint

CREATE INDEX `user_notifications_recipient_date_idx`
ON `user_notifications` (`recipient_telegram_user_id`, `created_at`);

--> statement-breakpoint

CREATE INDEX `user_notifications_order_idx`
ON `user_notifications` (`order_id`, `created_at`);

--> statement-breakpoint

CREATE TABLE `notification_outbox` (
  `id` text PRIMARY KEY NOT NULL,
  `user_notification_id` text,
  `recipient_telegram_user_id` text NOT NULL,
  `channel` text NOT NULL DEFAULT 'telegram',
  `dedupe_key` text NOT NULL,
  `payload` text NOT NULL,
  `status` text NOT NULL DEFAULT 'pending',
  `attempt_count` integer NOT NULL DEFAULT 0,
  `max_attempts` integer NOT NULL DEFAULT 5,
  `next_attempt_at` integer NOT NULL,
  `locked_at` integer,
  `sent_at` integer,
  `last_error` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`user_notification_id`)
    REFERENCES `user_notifications`(`id`),
  FOREIGN KEY (`recipient_telegram_user_id`)
    REFERENCES `telegram_miniapp_users`(`telegram_user_id`)
);

--> statement-breakpoint

CREATE UNIQUE INDEX `notification_outbox_dedupe_unique`
ON `notification_outbox` (`dedupe_key`);

--> statement-breakpoint

CREATE INDEX `notification_outbox_retry_idx`
ON `notification_outbox` (`status`, `next_attempt_at`);

--> statement-breakpoint

CREATE INDEX `notification_outbox_order_recipient_idx`
ON `notification_outbox` (`recipient_telegram_user_id`, `created_at`);
