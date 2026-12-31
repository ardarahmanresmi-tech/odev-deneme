-- Basit CRM PostgreSQL (Neon DB) Şeması
-- Uygulama ilk çalıştığında tabloyu otomatik oluşturur, ancak dilerseniz Neon SQL Editor'de de çalıştırabilirsiniz.

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  phone VARCHAR(50) DEFAULT '',
  company VARCHAR(150) DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'lead' CHECK (status IN ('lead', 'active', 'inactive')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_status ON customers (status);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers (created_at DESC);
