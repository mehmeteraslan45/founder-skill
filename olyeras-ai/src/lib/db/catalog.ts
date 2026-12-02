// Herkese açık katalog sorguları. Telefon, e-posta, vergi no ASLA döndürülmez (platform dışı anlaşmayı ve veri sızıntısını önler).
import { getPool } from "./pool";

export interface CatalogFilters {
  q?: string; category?: string; companyId?: number; pageSize?: number; ids?: number[]; district?: string; withOperator?: boolean;
  yearMin?: number; capacityMin?: number; priceMaxKurus?: bigint;
  availableFrom?: string; availableTo?: string;   // YYYY-MM-DD, [from, to] gün dahil
  sort?: "yeni" | "fiyat_artan" | "fiyat_azalan" | "yil";
  page?: number;
}
export const PAGE_SIZE = 24;

export interface CatalogItem {
  id: number; title: string | null; brand: string | null; model: string | null; year: number | null;
  capacity_value: string | null; capacity_unit: string | null; with_operator: boolean;
  daily_rate_kurus: string | null; district: string; neighborhood: string | null;
  category_slug: string; category_name: string; company_id: number; company_name: string;
  company_verified: boolean; review_avg: string | null; review_count: number; photo: string | null;
}

const SORTS: Record<NonNullable<CatalogFilters["sort"]>, string> = {
  yeni: "m.created_at DESC, m.id DESC",
  fiyat_artan: "m.daily_rate_kurus ASC NULLS LAST, m.id DESC",
  fiyat_azalan: "m.daily_rate_kurus DESC NULLS LAST, m.id DESC",
  yil: "m.year DESC NULLS LAST, m.id DESC",
};

export async function searchMachines(f: CatalogFilters): Promise<{ items: CatalogItem[]; total: number; page: number; pages: number }> {
  const where: string[] = ["m.active", "m.public_listing"];
  const args: unknown[] = [];
  const p = (v: unknown) => { args.push(v); return `$${args.length}`; };

  if (f.q) {
    const like = p(`%${f.q.replace(/[%_\\]/g, (c) => "\\" + c)}%`);
    where.push(`(m.title ILIKE ${like} OR m.brand ILIKE ${like} OR m.model ILIKE ${like} OR c.name ILIKE ${like} OR m.description ILIKE ${like})`);
  }
  if (f.category) where.push(`c.slug = ${p(f.category)}`);
  if (f.companyId) where.push(`m.company_id = ${p(f.companyId)}`);
  if (f.ids) where.push(`m.id = ANY(${p(f.ids)}::bigint[])`);
  if (f.district) where.push(`m.district ILIKE ${p(f.district)}`);
  if (f.withOperator !== undefined) where.push(`m.with_operator = ${p(f.withOperator)}`);
  if (f.yearMin) where.push(`m.year >= ${p(f.yearMin)}`);
  if (f.capacityMin) where.push(`m.capacity_value >= ${p(f.capacityMin)}`);
  if (f.priceMaxKurus !== undefined) where.push(`m.daily_rate_kurus <= ${p(f.priceMaxKurus.toString())}`);
  if (f.availableFrom) {
    const from = p(f.availableFrom), to = p(f.availableTo || f.availableFrom);
    const range = `tstzrange(${from}::date, (${to}::date + 1), '[)')`;
    where.push(`NOT EXISTS (SELECT 1 FROM availability_blocks b WHERE b.machine_id = m.id AND b.period && ${range})`);
    where.push(`NOT EXISTS (SELECT 1 FROM reservations r WHERE r.machine_id = m.id AND r.status IN ('onayli','aktif') AND r.period && ${range})`);
  }
  const base = `FROM machines m JOIN machine_categories c ON c.id = m.category_id JOIN companies co ON co.id = m.company_id
                WHERE ${where.join(" AND ")}`;
  const total = Number((await getPool().query(`SELECT count(*) ${base}`, args)).rows[0].count);
  const size = Math.min(Math.max(1, f.pageSize ?? PAGE_SIZE), 200);
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(1, f.page ?? 1), pages);
  const items = (await getPool().query(
    `SELECT m.id, m.title, m.brand, m.model, m.year, m.capacity_value, m.capacity_unit, m.with_operator, m.daily_rate_kurus,
            m.district, m.neighborhood, c.slug AS category_slug, c.name AS category_name,
            co.id AS company_id, co.legal_name AS company_name, (co.verified_at IS NOT NULL) AS company_verified,
            (SELECT round(avg(score),1) FROM reviews rv WHERE rv.to_company_id = co.id) AS review_avg,
            (SELECT count(*)::int FROM reviews rv WHERE rv.to_company_id = co.id) AS review_count,
            (SELECT p.storage_key FROM machine_photos p WHERE p.machine_id = m.id ORDER BY p.sort, p.id LIMIT 1) AS photo
       ${base} ORDER BY ${SORTS[f.sort ?? "yeni"]} LIMIT ${size} OFFSET ${(page - 1) * size}`, args)).rows;
  return { items: items.map((r) => ({ ...r, id: Number(r.id), company_id: Number(r.company_id) })), total, page, pages };
}

export async function categoriesWithCounts() {
  return (await getPool().query(
    `SELECT c.id, c.slug, c.name, count(m.id)::int AS n FROM machine_categories c
       LEFT JOIN machines m ON m.category_id = c.id AND m.active AND m.public_listing
      GROUP BY c.id ORDER BY n DESC, c.name`)).rows as { id: number; slug: string; name: string; n: number }[];
}

export async function districtsWithCounts() {
  return (await getPool().query(
    `SELECT district, count(*)::int AS n FROM machines WHERE active AND public_listing GROUP BY district ORDER BY n DESC LIMIT 30`)).rows as { district: string; n: number }[];
}

export async function getMachinePublic(id: number) {
  const r = await getPool().query(
    `SELECT m.id, m.title, m.description, m.brand, m.model, m.year, m.operating_weight_kg, m.capacity_value, m.capacity_unit,
            m.specs, m.with_operator, m.daily_rate_kurus, m.district, m.neighborhood, m.updated_at,
            c.slug AS category_slug, c.name AS category_name, c.needs_operator_cert,
            co.id AS company_id, co.legal_name AS company_name, (co.verified_at IS NOT NULL) AS company_verified
       FROM machines m JOIN machine_categories c ON c.id = m.category_id JOIN companies co ON co.id = m.company_id
      WHERE m.id = $1 AND m.active AND m.public_listing`, [id]);
  if (!r.rowCount) return null;
  return { ...r.rows[0], id: Number(r.rows[0].id), company_id: Number(r.rows[0].company_id) };
}

/** Önümüzdeki N gün için dolu günler (blok veya aktif rezervasyon). Yalnız tarih; müşteri bilgisi yok. */
export async function busyDays(machineId: number, days = 35): Promise<string[]> {
  const r = await getPool().query(
    `SELECT to_char(d, 'YYYY-MM-DD') AS day FROM generate_series(current_date, current_date + ($2::int - 1), interval '1 day') d
      WHERE EXISTS (SELECT 1 FROM availability_blocks b WHERE b.machine_id = $1 AND b.period && tstzrange(d, d + interval '1 day', '[)'))
         OR EXISTS (SELECT 1 FROM reservations r WHERE r.machine_id = $1 AND r.status IN ('onayli','aktif') AND r.period && tstzrange(d, d + interval '1 day', '[)'))`,
    [machineId, days]);
  return r.rows.map((x) => x.day);
}

export async function getCompanyPublic(id: number) {
  const r = await getPool().query(
    `SELECT co.id, co.legal_name, co.district, co.city, co.sector, co.about, co.created_at, (co.verified_at IS NOT NULL) AS verified,
            (SELECT round(avg(score),1) FROM reviews WHERE to_company_id = co.id) AS review_avg,
            (SELECT count(*)::int FROM reviews WHERE to_company_id = co.id) AS review_count,
            (SELECT count(*)::int FROM offers o JOIN requests rq ON rq.id = o.request_id
              WHERE o.supplier_company_id = co.id AND o.status = 'kabul' AND rq.status = 'tamamlandi') AS completed_jobs
       FROM companies co WHERE co.id = $1 AND co.kind <> 'musteri'`, [id]);
  if (!r.rowCount) return null;
  const reviews = (await getPool().query(
    `SELECT score, comment, created_at FROM reviews WHERE to_company_id = $1 ORDER BY created_at DESC LIMIT 10`, [id])).rows;
  return { ...r.rows[0], id: Number(r.rows[0].id), reviews };
}
