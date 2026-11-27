
-- Original Net: Initial seed for 11 regular Telegram gifts
-- Target: Development database only


-- 1. Gift models
INSERT OR IGNORE INTO gift_models (
  id, telegram_gift_id, slug, title, emoji, display_order,
  is_active, created_at, updated_at
)
VALUES
('gift_heart', '5170145012310081615', 'heart-gift', 'هدیه قلبی', '💝', 1, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_teddy', '5170233102089322756', 'teddy-bear', 'خرس عروسکی', '🧸', 2, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_box', '5170250947678437525', 'gift-box', 'جعبه هدیه', '🎁', 3, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_rose', '5168103777563050263', 'rose', 'گل رز', '🌹', 4, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_birthday_cake', '5170144170496491616', 'birthday-cake', 'کیک تولد', '🎂', 5, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_bouquet', '5170314324215857265', 'bouquet', 'دسته گل', '💐', 6, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_rocket', '5170564780938756245', 'rocket', 'موشک', '🚀', 7, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_champagne', '6028601630662853006', 'champagne', 'بطری شامپاین', '🍾', 8, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_trophy', '5168043875654172773', 'trophy', 'جام قهرمانی', '🏆', 9, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_ring', '5170690322832818290', 'ring', 'انگشتر', '💍', 10, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_diamond', '5170521118301225164', 'diamond', 'الماس', '💎', 11, 1, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);

-- 2. Initial versions
INSERT OR IGNORE INTO gift_versions (
  id, gift_model_id, version_number, previous_version_id,
  change_type, changed_fields, title, purchase_stars, convert_stars,
  is_limited, is_sold_out, is_premium_only,
  sticker_source_type, sticker_mime_type, sticker_emoji,
  sticker_width, sticker_height, snapshot, source_payload,
  detected_at, created_at
)
VALUES
('gift_heart_v1', 'gift_heart', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 15, 13, 0, 0, 0, 'animated', 'application/x-tgsticker', '💝', 512, 512, '{"telegramGiftId":"5170145012310081615","emoji":"💝","purchaseStars":15,"convertStars":13}', '{"telegramGiftId":"5170145012310081615","emoji":"💝","purchaseStars":15,"convertStars":13}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_teddy_v1', 'gift_teddy', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 15, 13, 0, 0, 0, 'animated', 'application/x-tgsticker', '🧸', 512, 512, '{"telegramGiftId":"5170233102089322756","emoji":"🧸","purchaseStars":15,"convertStars":13}', '{"telegramGiftId":"5170233102089322756","emoji":"🧸","purchaseStars":15,"convertStars":13}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_box_v1', 'gift_box', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 25, 21, 0, 0, 0, 'animated', 'application/x-tgsticker', '🎁', 512, 512, '{"telegramGiftId":"5170250947678437525","emoji":"🎁","purchaseStars":25,"convertStars":21}', '{"telegramGiftId":"5170250947678437525","emoji":"🎁","purchaseStars":25,"convertStars":21}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_rose_v1', 'gift_rose', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 25, 21, 0, 0, 0, 'animated', 'application/x-tgsticker', '🌹', 512, 512, '{"telegramGiftId":"5168103777563050263","emoji":"🌹","purchaseStars":25,"convertStars":21}', '{"telegramGiftId":"5168103777563050263","emoji":"🌹","purchaseStars":25,"convertStars":21}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_birthday_cake_v1', 'gift_birthday_cake', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 50, 43, 0, 0, 0, 'animated', 'application/x-tgsticker', '🎂', 512, 512, '{"telegramGiftId":"5170144170496491616","emoji":"🎂","purchaseStars":50,"convertStars":43}', '{"telegramGiftId":"5170144170496491616","emoji":"🎂","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_bouquet_v1', 'gift_bouquet', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 50, 43, 0, 0, 0, 'animated', 'application/x-tgsticker', '💐', 512, 512, '{"telegramGiftId":"5170314324215857265","emoji":"💐","purchaseStars":50,"convertStars":43}', '{"telegramGiftId":"5170314324215857265","emoji":"💐","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_rocket_v1', 'gift_rocket', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 50, 43, 0, 0, 0, 'animated', 'application/x-tgsticker', '🚀', 512, 512, '{"telegramGiftId":"5170564780938756245","emoji":"🚀","purchaseStars":50,"convertStars":43}', '{"telegramGiftId":"5170564780938756245","emoji":"🚀","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_champagne_v1', 'gift_champagne', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 50, 43, 0, 0, 0, 'animated', 'application/x-tgsticker', '🍾', 512, 512, '{"telegramGiftId":"6028601630662853006","emoji":"🍾","purchaseStars":50,"convertStars":43}', '{"telegramGiftId":"6028601630662853006","emoji":"🍾","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_trophy_v1', 'gift_trophy', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 100, 85, 0, 0, 0, 'animated', 'application/x-tgsticker', '🏆', 512, 512, '{"telegramGiftId":"5168043875654172773","emoji":"🏆","purchaseStars":100,"convertStars":85}', '{"telegramGiftId":"5168043875654172773","emoji":"🏆","purchaseStars":100,"convertStars":85}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_ring_v1', 'gift_ring', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 100, 85, 0, 0, 0, 'animated', 'application/x-tgsticker', '💍', 512, 512, '{"telegramGiftId":"5170690322832818290","emoji":"💍","purchaseStars":100,"convertStars":85}', '{"telegramGiftId":"5170690322832818290","emoji":"💍","purchaseStars":100,"convertStars":85}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_diamond_v1', 'gift_diamond', 1, NULL, 'initial', '["purchaseStars","convertStars","sticker"]', NULL, 100, 85, 0, 0, 0, 'animated', 'application/x-tgsticker', '💎', 512, 512, '{"telegramGiftId":"5170521118301225164","emoji":"💎","purchaseStars":100,"convertStars":85}', '{"telegramGiftId":"5170521118301225164","emoji":"💎","purchaseStars":100,"convertStars":85}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);

-- 3. Current state
INSERT OR IGNORE INTO gift_current_state (
  gift_model_id, current_version_id, purchase_stars, convert_stars,
  is_limited, is_sold_out, is_premium_only,
  availability, per_user_availability, sold_out_info,
  upgrade_stars, upgrade_variants, locked_until, resale_floor_price,
  has_peer_color, sticker_source_type, sticker_mime_type, sticker_emoji,
  sticker_width, sticker_height, sticker_file_name, sticker_is_valid,
  raw_data, first_seen_at, last_seen_at, updated_at
)
VALUES
('gift_heart', 'gift_heart_v1', 15, 13, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '💝', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170145012310081615","emoji":"💝","purchaseStars":15,"convertStars":13}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_teddy', 'gift_teddy_v1', 15, 13, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🧸', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170233102089322756","emoji":"🧸","purchaseStars":15,"convertStars":13}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_box', 'gift_box_v1', 25, 21, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🎁', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170250947678437525","emoji":"🎁","purchaseStars":25,"convertStars":21}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_rose', 'gift_rose_v1', 25, 21, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🌹', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5168103777563050263","emoji":"🌹","purchaseStars":25,"convertStars":21}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_birthday_cake', 'gift_birthday_cake_v1', 50, 43, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🎂', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170144170496491616","emoji":"🎂","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_bouquet', 'gift_bouquet_v1', 50, 43, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '💐', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170314324215857265","emoji":"💐","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_rocket', 'gift_rocket_v1', 50, 43, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🚀', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170564780938756245","emoji":"🚀","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_champagne', 'gift_champagne_v1', 50, 43, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🍾', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"6028601630662853006","emoji":"🍾","purchaseStars":50,"convertStars":43}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_trophy', 'gift_trophy_v1', 100, 85, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '🏆', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5168043875654172773","emoji":"🏆","purchaseStars":100,"convertStars":85}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_ring', 'gift_ring_v1', 100, 85, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '💍', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170690322832818290","emoji":"💍","purchaseStars":100,"convertStars":85}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000),
('gift_diamond', 'gift_diamond_v1', 100, 85, 0, 0, 0, NULL, NULL, NULL, NULL, '0', NULL, NULL, 0, 'animated', 'application/x-tgsticker', '💎', 512, 512, 'AnimatedSticker.tgs', NULL, '{"telegramGiftId":"5170521118301225164","emoji":"💎","purchaseStars":100,"convertStars":85}', CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000, CAST(strftime('%s','now') AS INTEGER)*1000);

