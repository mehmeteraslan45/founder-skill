import type { MetadataRoute } from "next";
import { getPool } from "@/lib/db/pool";
import { ROUTES, projectPath } from "@/i18n/dict";
import { PROJECTS } from "@/content/projects";
export const dynamic = "force-dynamic";
const BASE = process.env.SITE_URL || "https://olyerasai.com";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const p = getPool();
  const [cats, machines, firms] = await Promise.all([
    p.query(`SELECT slug FROM machine_categories`),
    p.query(`SELECT id, updated_at FROM machines WHERE active AND public_listing ORDER BY id DESC LIMIT 5000`),
    p.query(`SELECT DISTINCT company_id AS id FROM machines WHERE active AND public_listing LIMIT 5000`)]);
  const corp = (Object.keys(ROUTES.tr) as (keyof typeof ROUTES.tr)[]).flatMap((k) => [
    { url: `${BASE}${ROUTES.tr[k]}`, alternates: { languages: { tr: `${BASE}${ROUTES.tr[k]}`, en: `${BASE}${ROUTES.en[k]}` } } }, { url: `${BASE}${ROUTES.en[k]}` }]);
  const projects = PROJECTS.flatMap((p) => [{ url: `${BASE}${projectPath("tr", p.slug.tr)}` }, { url: `${BASE}${projectPath("en", p.slug.en)}` }]);
  return [...corp, ...projects, { url: `${BASE}/kiralama` }, { url: `${BASE}/makineler` },
    ...cats.rows.map((c) => ({ url: `${BASE}/makineler/kategori/${c.slug}` })),
    ...machines.rows.map((m) => ({ url: `${BASE}/makine/${m.id}`, lastModified: m.updated_at })),
    ...firms.rows.map((f) => ({ url: `${BASE}/firma/${f.id}` }))];
}
