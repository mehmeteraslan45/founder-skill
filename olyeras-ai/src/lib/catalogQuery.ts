// Katalog URL parametreleri <-> filtre. Hem sayfa hem kayıtlı aramalar kullanır.
import { z } from "zod";
import { parseTL } from "./domain/money";
import type { CatalogFilters } from "./db/catalog";

const Q = z.object({
  q: z.string().trim().max(80).optional(), district: z.string().trim().max(60).optional(),
  operator: z.enum(["1", "0"]).optional().catch(undefined), yil: z.coerce.number().int().min(1970).max(2100).optional().catch(undefined),
  kapasite: z.coerce.number().positive().max(1e5).optional().catch(undefined), fiyat: z.string().max(20).optional(),
  bas: z.iso.date().optional().catch(undefined), bit: z.iso.date().optional().catch(undefined),
  sirala: z.enum(["yeni", "fiyat_artan", "fiyat_azalan", "yil"]).optional().catch(undefined),
  sayfa: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});
export type RawParams = Record<string, string | string[] | undefined>;
export type ParsedQuery = z.infer<typeof Q>;

export function flatten(params: RawParams): Record<string, string> {
  return Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
    .filter(([, v]) => v !== "" && v !== undefined)) as Record<string, string>;
}
export function parseCatalogParams(params: RawParams, categorySlug?: string): { q: ParsedQuery; filters: CatalogFilters } {
  const q = Q.safeParse(flatten(params)).data ?? {};
  let priceMaxKurus: bigint | undefined;
  try { priceMaxKurus = q.fiyat ? parseTL(q.fiyat) : undefined; } catch { priceMaxKurus = undefined; }
  return { q, filters: { q: q.q, category: categorySlug, district: q.district, withOperator: q.operator ? q.operator === "1" : undefined,
    yearMin: q.yil, capacityMin: q.kapasite, priceMaxKurus, availableFrom: q.bas, availableTo: q.bit ?? q.bas, sort: q.sirala, page: q.sayfa } };
}
/** "/makineler/kategori/x?q=..." -> filtreler. Geçersiz yol null. */
export function filtersFromPath(p: string): CatalogFilters | null {
  let u: URL; try { u = new URL(p, "http://x"); } catch { return null; }
  const m = u.pathname.match(/^\/makineler(?:\/kategori\/([a-z_]+))?\/?$/); if (!m) return null;
  const params: RawParams = {}; u.searchParams.forEach((v, k) => { if (k !== "sayfa") params[k] = v; });
  return parseCatalogParams(params, m[1]).filters;
}
