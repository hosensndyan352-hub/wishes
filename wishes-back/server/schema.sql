CREATE TABLE IF NOT EXISTS drawings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  orphan_name TEXT NOT NULL,
  age INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  default_note TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  orphan_name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age BETWEEN 1 AND 18),
  city TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  estimated_cost NUMERIC(12,2) NOT NULL CHECK (estimated_cost > 0),
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  paid_offset NUMERIC(12,2) NOT NULL DEFAULT 0,
  expected_date TEXT NOT NULL,
  is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'partial', 'fulfilled')),
  fulfilled_by_donor_name TEXT,
  assigned_drawing_id TEXT REFERENCES drawings(id),
  thank_you_note TEXT,
  created_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS transfer_sources (
  id TEXT PRIMARY KEY,
  bank_name TEXT NOT NULL,
  account_holder TEXT NOT NULL,
  account_number TEXT NOT NULL,
  iban TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS donors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  backup_phone TEXT,
  joined_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transfers (
  id TEXT PRIMARY KEY,
  wish_id TEXT NOT NULL REFERENCES wishes(id),
  donor_name TEXT NOT NULL,
  donor_email TEXT NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('financial', 'in-kind')),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  source_name TEXT NOT NULL,
  date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'scheduled', 'pending_review')),
  notes TEXT,
  created_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS transfers_wish_idx ON transfers (wish_id);
CREATE INDEX IF NOT EXISTS transfers_donor_idx ON transfers (donor_email);

CREATE TABLE IF NOT EXISTS orphans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  age INTEGER NOT NULL,
  city TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  registered_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_codes (
  email TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  sent_at BIGINT NOT NULL,
  window_start BIGINT NOT NULL,
  sent_count INTEGER NOT NULL
);
