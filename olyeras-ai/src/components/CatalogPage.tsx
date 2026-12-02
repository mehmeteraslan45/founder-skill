import Link from "next/link";
import { z } from "zod";
import { searchMachines, categoriesWithCounts, districtsWithCounts, type CatalogFilters } from "@/lib/db/catalog";
import { parseTL } from "@/lib/domain/money";
import { MachineCard } from "./MachineCard";

const Q = z.object({
  q: z.string().trim().max(80).optional(), district: z.string().trim().max(60).optional(),
  operator: z.enum(["1", "0"]).optional(), yil: z.coerce.number().int().min(1970).max(2100).optional().catch(undefined),
  kapasite: z.coerce.number().positive().max(1e5).optional().catch(undefined), fiyat: z.string().max(20).optional(),
  bas: z.iso.date().optional().catch(undefined), bit: z.iso.date().optional().catch(undefined),
  sirala: z.enum(["yeni", "fiyat_artan", "fiyat_azalan", "yil"]).optional().catch(undefined),
  sayfa: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});
export type RawParams = Record<string, string | string[] | undefined>;

export async function CatalogPage({ params, category }: { params: RawParams; category?: { slug: string; name: string } }) {
  const flat = Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]).filter(([, v]) => v !== "" && v !== undefined));
  const q = Q.safeParse(flat).data ?? {};
  let priceMaxKurus: bigint | undefined;
  try { priceMaxKurus = q.fiyat ? parseTL(q.fiyat) : undefined; } catch { priceMaxKurus = undefined; }
  const f: CatalogFilters = { q: q.q, category: category?.slug, district: q.district, withOperator: q.operator ? q.operator === "1" : undefined,
    yearMin: q.yil, capacityMin: q.kapasite, priceMaxKurus, availableFrom: q.bas, availableTo: q.bit ?? q.bas, sort: q.sirala, page: q.sayfa };
  const [res, cats, districts] = await Promise.all([searchMachines(f), categoriesWithCounts(), districtsWithCounts()]);
  const base = category ? `/makineler/kategori/${category.slug}` : "/makineler";
  const pageHref = (n: number) => { const sp = new URLSearchParams(flat as Record<string, string>); sp.set("sayfa", String(n)); return `${base}?${sp}`; };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <nav aria-label="Konum" className="muted"><Link href="/" className="underline">Ana sayfa</Link> / <Link href="/makineler" className="underline">Makineler</Link>{category && <> / {category.name}</>}</nav>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{category ? `Kiralık ${category.name}` : "Kiralık iş makineleri"}</h1>
        <p className="muted" aria-live="polite">{res.total} makine</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-4">
          <form method="get" action={base} className="card space-y-3 p-4" role="search" aria-label="Makine filtreleri">
            <div><label className="label" htmlFor="f-q">Ara</label><input id="f-q" name="q" defaultValue={q.q} className="input" placeholder="marka, model, iş…" /></div>
            <div><label className="label" htmlFor="f-d">İlçe</label>
              <select id="f-d" name="district" className="input" defaultValue={q.district ?? ""}><option value="">Tümü</option>{districts.map((d) => <option key={d.district} value={d.district}>{d.district} ({d.n})</option>)}</select></div>
            <fieldset><legend className="label">Müsait tarih</legend>
              <div className="grid grid-cols-2 gap-2"><input aria-label="Başlangıç" type="date" name="bas" min={today} defaultValue={q.bas} className="input px-2" /><input aria-label="Bitiş" type="date" name="bit" min={today} defaultValue={q.bit} className="input px-2" /></div></fieldset>
            <div><label className="label" htmlFor="f-o">Operatör</label>
              <select id="f-o" name="operator" className="input" defaultValue={q.operator ?? ""}><option value="">Fark etmez</option><option value="1">Operatörlü</option><option value="0">Operatörsüz</option></select></div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="label" htmlFor="f-y">Min. yıl</label><input id="f-y" name="yil" inputMode="numeric" defaultValue={q.yil} className="input" /></div>
              <div><label className="label" htmlFor="f-k">Min. kapasite</label><input id="f-k" name="kapasite" inputMode="decimal" defaultValue={q.kapasite} className="input" /></div>
            </div>
            <div><label className="label" htmlFor="f-f">Maks. günlük fiyat (TL)</label><input id="f-f" name="fiyat" inputMode="decimal" defaultValue={q.fiyat} className="input" /></div>
            <div><label className="label" htmlFor="f-s">Sıralama</label>
              <select id="f-s" name="sirala" className="input" defaultValue={q.sirala ?? "yeni"}><option value="yeni">En yeni ilan</option><option value="fiyat_artan">Fiyat (artan)</option><option value="fiyat_azalan">Fiyat (azalan)</option><option value="yil">Model yılı</option></select></div>
            <div className="flex gap-2"><button className="btn flex-1">Filtrele</button><Link href={base} className="btn-ghost">Temizle</Link></div>
          </form>
          <nav className="card p-4" aria-label="Kategoriler">
            <h2 className="mb-2 font-semibold">Kategoriler</h2>
            <ul className="space-y-1 text-sm">{cats.map((c) => (
              <li key={c.slug}><Link className={`flex justify-between rounded px-2 py-1 hover:bg-paper ${category?.slug === c.slug ? "bg-paper font-semibold" : ""}`} href={`/makineler/kategori/${c.slug}`}><span>{c.name}</span><span className="text-steel">{c.n}</span></Link></li>))}</ul>
          </nav>
        </aside>

        <section aria-label="Sonuçlar">
          {res.items.length === 0 ? (
            <div className="card text-center">
              <p className="font-semibold">Bu kriterlere uygun makine bulunamadı.</p>
              <p className="muted mt-1">Talebinizi yazın; bölgedeki firmalar size teklif göndersin.</p>
              <Link href="/" className="btn mt-4">Talep oluştur</Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 [&>li]:relative">{res.items.map((m) => <MachineCard key={m.id} m={m} />)}</ul>
          )}
          {res.pages > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-2" aria-label="Sayfalar">
              {res.page > 1 && <Link className="btn-ghost" href={pageHref(res.page - 1)}>Önceki</Link>}
              <span className="muted">Sayfa {res.page} / {res.pages}</span>
              {res.page < res.pages && <Link className="btn-ghost" href={pageHref(res.page + 1)}>Sonraki</Link>}
            </nav>
          )}
          <p className="muted mt-4">Fiyatlar firmaların girdiği günlük liste fiyatlarıdır; kesin fiyat teklifle belirlenir. Firma iletişim bilgileri teklif kabulünde paylaşılır.</p>
        </section>
      </div>
    </div>
  );
}
