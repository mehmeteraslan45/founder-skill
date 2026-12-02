// Basit, sıralı SQL göç aracı. Uygulanan dosyalar schema_migrations tablosunda tutulur.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import pg from "pg";
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL gerekli"); process.exit(1); }
if (/olyeras\.com\.tr|prod/i.test(url) && process.env.APP_ENV !== "production") {
  console.error("Güvenlik: canlı görünen veritabanına APP_ENV=production olmadan göç yapılmaz."); process.exit(1);
}
const c = new pg.Client({ connectionString: url });
await c.connect();
await c.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "db", "migrations");
for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
  const done = await c.query("SELECT 1 FROM schema_migrations WHERE name=$1", [f]);
  if (done.rowCount) continue;
  await c.query(readFileSync(path.join(dir, f), "utf8"));
  await c.query("INSERT INTO schema_migrations(name) VALUES ($1)", [f]);
  console.log("uygulandı:", f);
}
await c.end();
