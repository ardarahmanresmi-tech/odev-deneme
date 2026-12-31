import { Pool } from "pg";

declare global {
  var __pgPool: Pool | undefined;
  var __schemaInitPromise: Promise<void> | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL ortam değişkeni tanımlı değil. Lütfen Neon DB bağlantı adresini .env dosyasına ekleyin."
    );
  }

  const requiresSsl =
    connectionString.includes("neon.tech") ||
    connectionString.includes("sslmode=require") ||
    process.env.NODE_ENV === "production";

  return new Pool({
    connectionString,
    ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
    max: 5,
  });
}

export function getPool(): Pool {
  if (!globalThis.__pgPool) {
    globalThis.__pgPool = createPool();
  }
  return globalThis.__pgPool;
}

export async function ensureSchema(): Promise<void> {
  if (!globalThis.__schemaInitPromise) {
    globalThis.__schemaInitPromise = (async () => {
      const pool = getPool();
      await pool.query(`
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
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_customers_status ON customers (status);
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers (created_at DESC);
      `);
    })().catch((err) => {
      // Başarısız olursa bir sonraki istekte tekrar denenebilsin
      globalThis.__schemaInitPromise = undefined;
      throw err;
    });
  }

  return globalThis.__schemaInitPromise;
}
