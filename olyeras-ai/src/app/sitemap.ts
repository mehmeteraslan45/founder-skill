import type { MetadataRoute } from "next";
import { getPool } from "@/lib/db/pool";
export const dynamic = "force-dynamic";
const BASE = process.env.SITE_URL || "https://olyerasai.com";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const p = getPool();
  const [cats, machines, firms] = await Promise.all([
    p.query(`SELECT slug FROM machine_categories`),
    p.query(`SELECT id, updated_at FROM machines WHERE active AND public_listing ORDER BY id DESC LIMIT 5000`),
    p.query(`SELECT DISTINCT company_id AS id FROM machines WHERE active AND public_listing LIMIT 5000`)]);
  return [{ url: `${BASE}/`, alternates: { languages: { tr: `${BASE}/`, en: `${BASE}/en` } } }, { url: `${BASE}/en` }, { url: `${BASE}/kiralama` }, { url: `${BASE}/makineler` },
    ...cats.rows.map((c) => ({ url: `${BASE}/makineler/kategori/${c.slug}` })),
    ...machines.rows.map((m) => ({ url: `${BASE}/makine/${m.id}`, lastModified: m.updated_at })),
    ...firms.rows.map((f) => ({ url: `${BASE}/firma/${f.id}` }))];
}
