ALTER TABLE telegram_miniapp_users
ADD COLUMN bot_chat_id TEXT;

ALTER TABLE telegram_miniapp_users
ADD COLUMN bot_started_at INTEGER;

ALTER TABLE telegram_miniapp_users
ADD COLUMN bot_last_seen_at INTEGER;

ALTER TABLE telegram_miniapp_users
ADD COLUMN bot_last_message_at INTEGER;

ALTER TABLE telegram_miniapp_users
ADD COLUMN bot_blocked_at INTEGER;

ALTER TABLE telegram_miniapp_users
ADD COLUMN bot_status TEXT NOT NULL DEFAULT 'not_started'
CHECK (
  bot_status IN (
    'not_started',
    'active',
    'blocked'
  )
);

CREATE INDEX telegram_miniapp_users_bot_status_idx
ON telegram_miniapp_users(bot_status);

CREATE INDEX telegram_miniapp_users_bot_started_at_idx
ON telegram_miniapp_users(bot_started_at);