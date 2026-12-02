// Sabit pencereli deneme sınırı (PostgreSQL). Tek sunucu/çok sunucu fark etmez; ek servis gerekmez.
import { getPool } from "../db/pool";

export const LIMITS = {
  login:    { limit: 10, windowSec: 900 },   // IP+e-posta başına 15 dk'da 10
  mfa:      { limit: 6,  windowSec: 900 },
  register: { limit: 5,  windowSec: 3600 },  // IP başına saatte 5
  request:  { limit: 20, windowSec: 3600 },  // kullanıcı başına saatte 20 talep
  message:  { limit: 60, windowSec: 3600 },
  analyze:  { limit: 60, windowSec: 3600 },
  upload:   { limit: 40, windowSec: 3600 },
} as const;
export type LimitName = keyof typeof LIMITS;

export class RateLimitError extends Error { constructor() { super("Çok fazla deneme. Lütfen biraz sonra tekrar deneyin."); } }

/** Sayaç artırır; sınır aşıldıysa false. */
export async function hit(name: LimitName, subject: string): Promise<boolean> {
  const { limit, windowSec } = LIMITS[name];
  const r = await getPool().query(
    `INSERT INTO rate_limits(key, window_start, count)
     VALUES ($1, to_timestamp(floor(extract(epoch FROM now()) / $2) * $2), 1)
     ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1 RETURNING count`,
    [`${name}:${subject}`, windowSec]);
  if (Math.random() < 0.01) getPool().query(`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`).catch(() => {});
  return r.rows[0].count <= limit;
}
export async function enforce(name: LimitName, subject: string) { if (!(await hit(name, subject))) throw new RateLimitError(); }
