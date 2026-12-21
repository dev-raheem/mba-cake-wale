-- Products added or changed on the admin page, their photos, and the
-- delivery charge for Mini & Nano Cakes.

-- Photos uploaded on the admin page (already resized in the browser).
-- Stored as base64 text and served at /api/images/<id>.
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Delivery charge added to the order (Mini & Nano Cakes delivered home).
ALTER TABLE orders ADD COLUMN delivery_charge INTEGER NOT NULL DEFAULT 0;

INSERT OR IGNORE INTO settings (key, value) VALUES ('catalog', '{"edits":{},"added":[]}');
INSERT OR IGNORE INTO settings (key, value) VALUES ('smallCakeDelivery', '0');
