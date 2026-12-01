INSERT INTO currencies
(code, name, symbol, decimal_places, is_active, created_at, updated_at)
VALUES
('USD', 'دلار آمریکا', '$', 2, 1, unixepoch() * 1000, unixepoch() * 1000),
('USDT', 'تتر', 'USDT', 4, 1, unixepoch() * 1000, unixepoch() * 1000),
('GRAM', 'گرام', 'GRAM', 4, 1, unixepoch() * 1000, unixepoch() * 1000),
('TMN', 'تومان', 'تومان', 0, 1, unixepoch() * 1000, unixepoch() * 1000),
('XTR', 'تلگرام استارز', '⭐', 0, 1, unixepoch() * 1000, unixepoch() * 1000)
ON CONFLICT(code) DO UPDATE SET
name = excluded.name,
symbol = excluded.symbol,
decimal_places = excluded.decimal_places,
is_active = 1,
updated_at = unixepoch() * 1000;

INSERT INTO exchange_rate_sources
(id, source_key, name, source_type, priority, is_active, description, created_at, updated_at)
VALUES
('src_nerkhara', 'nerkhara', 'نرخ‌آرا', 'api', 1, 1, 'منبع اصلی نرخ USDT به تومان', unixepoch() * 1000, unixepoch() * 1000),
('src_wallex', 'wallex', 'والکس', 'api', 2, 1, 'منبع پشتیبان USDT/TMN و منبع اصلی GRAM', unixepoch() * 1000, unixepoch() * 1000),
('src_gate_io', 'gate-io', 'Gate.io', 'api', 3, 1, 'منبع دوم نرخ GRAM/USDT', unixepoch() * 1000, unixepoch() * 1000),
('src_manual', 'manual', 'نرخ دستی', 'manual', 0, 1, 'ثبت دستی نرخ خرید و فروش توسط مدیر', unixepoch() * 1000, unixepoch() * 1000)
ON CONFLICT(source_key) DO UPDATE SET
name = excluded.name,
source_type = excluded.source_type,
priority = excluded.priority,
is_active = 1,
description = excluded.description,
updated_at = unixepoch() * 1000;