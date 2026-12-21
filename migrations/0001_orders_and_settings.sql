-- Orders, the order-number counter, admin settings and simple rate limits.

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);
-- The next order is value + 1, so the first one is MCW-SHK-500.
INSERT OR IGNORE INTO counters (name, value) VALUES ('order', 499);

CREATE TABLE IF NOT EXISTS orders (
  order_no TEXT PRIMARY KEY,
  seq INTEGER UNIQUE,
  client_ref TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  method TEXT NOT NULL,
  address TEXT,
  landmark TEXT,
  pickup_outlet TEXT,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  notes TEXT,
  items TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  coupon_code TEXT,
  coupon_percent INTEGER,
  status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_phone ON orders (phone);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT OR IGNORE INTO settings (key, value) VALUES ('prices', '{}');
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('coupons', '[{"code":"SHARIB15","percent":15,"pickupOnly":true,"active":true,"showOnSite":true}]');

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);
