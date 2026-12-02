import { Pool, type PoolClient } from "pg";

let pool: Pool | null = null;
export function getPool(): Pool {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL tanımlı değil (.env.local)");
    pool = new Pool({ connectionString: url, max: 5 });
  }
  return pool;
}
export async function closePool() { if (pool) { await pool.end(); pool = null; } }

/** İşlem (transaction); actorUserId denetim kaydı tetikleyicisine aktarılır. */
export async function tx<T>(actorUserId: number | null, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await getPool().connect();
  try {
    await c.query("BEGIN");
    await c.query("SELECT set_config('app.user_id', $1, true)", [actorUserId ? String(actorUserId) : ""]);
    const r = await fn(c);
    await c.query("COMMIT");
    return r;
  } catch (e) { await c.query("ROLLBACK"); throw e; }
  finally { c.release(); }
}
