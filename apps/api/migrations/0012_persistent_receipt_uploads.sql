CREATE TABLE `telegram_bot_pending_receipts` (
    `id` text PRIMARY KEY NOT NULL,
    `receipt_token_id` text NOT NULL,
    `payment_id` text NOT NULL,
    `order_id` text NOT NULL,
    `telegram_user_id` text NOT NULL,
    `expires_at` integer NOT NULL,
    `created_at` integer NOT NULL,

    FOREIGN KEY (`receipt_token_id`)
        REFERENCES `order_receipt_tokens`(`id`),

    FOREIGN KEY (`payment_id`)
        REFERENCES `payments`(`id`),

    FOREIGN KEY (`order_id`)
        REFERENCES `orders`(`id`),

    FOREIGN KEY (`telegram_user_id`)
        REFERENCES `telegram_miniapp_users`(`telegram_user_id`)
);

--> statement-breakpoint

CREATE UNIQUE INDEX `telegram_bot_pending_receipts_token_unique`
ON `telegram_bot_pending_receipts` (`receipt_token_id`);

--> statement-breakpoint

CREATE UNIQUE INDEX `telegram_bot_pending_receipts_user_unique`
ON `telegram_bot_pending_receipts` (`telegram_user_id`);

--> statement-breakpoint

CREATE INDEX `telegram_bot_pending_receipts_expiry_idx`
ON `telegram_bot_pending_receipts` (`expires_at`);

--> statement-breakpoint

CREATE INDEX `telegram_bot_pending_receipts_payment_idx`
ON `telegram_bot_pending_receipts` (`payment_id`);