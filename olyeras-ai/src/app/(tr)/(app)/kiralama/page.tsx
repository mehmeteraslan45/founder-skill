import Link from "next/link";
import { RequestForm } from "@/components/RequestForm";
import { listCategories } from "@/lib/db/repo";
import { categoriesWithCounts, searchMachines } from "@/lib/db/catalog";
import { currentUser } from "@/lib/session";
import { CategoryIcon } from "@/components/CategoryIcon";
import { MachineCard } from "@/components/MachineCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "İş makinesi kiralama ve hafriyat teklifleri", alternates: { canonical: "/kiralama" } };

export default async function Home() {
  const [cats, counts, latest, u] = await Promise.all([listCategories(), categoriesWithCounts(), searchMachines({ pageSize: 6 }), currentUser()]);
  return (
    <div className="space-y-10">
      <section>
        <p className="text-sm font-semibold text-steel">Didim pilot bölgesi</p>
        <h1 className="mt-1 text-3xl font-bold leading-tight sm:text-4xl">İş makinesi, hafriyat ve nakliye için<br className="hidden sm:block" /> tek talep, karşılaştırmalı teklif.</h1>
        <p className="mt-3 max-w-2xl text-ink-2">Ne lazım olduğunu yazın ya da makineleri inceleyin. Teklifleri fiyat, başlangıç ve vade ile yan yana görürsünüz.</p>
        <form action="/makineler" method="get" role="search" className="mt-5 flex max-w-2xl gap-2">
          <label htmlFor="h-q" className="sr-only">Makine ara</label>
          <input id="h-q" name="q" className="input" placeholder="Makine ara: ekskavatör, JCB, kamyon…" />
          <button className="btn shrink-0">Ara</button>
        </form>
      </section>

      <section aria-labelledby="kat">
        <div className="mb-3 flex items-baseline justify-between"><h2 id="kat" className="text-lg font-semibold">Kategoriler</h2><Link href="/makineler" className="text-sm underline">Tüm makineler</Link></div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{counts.slice(0, 10).map((c) => (
          <li key={c.slug}><Link href={`/makineler/kategori/${c.slug}`} className="card flex items-center gap-3 p-3 hover:border-ink">
            <CategoryIcon slug={c.slug} size={36} /><span className="min-w-0"><span className="block truncate text-sm font-medium">{c.name}</span><span className="text-xs text-steel">{c.n} ilan</span></span></Link></li>))}</ul>
      </section>

      <section aria-labelledby="talep">
        <h2 id="talep" className="mb-3 text-lg font-semibold">Talebinizi yazın, firmalar teklif versin</h2>
        <RequestForm categories={cats} loggedIn={!!u} />
      </section>

      {latest.items.length > 0 && (
        <section aria-labelledby="son">
          <div className="mb-3 flex items-baseline justify-between"><h2 id="son" className="text-lg font-semibold">Son eklenen makineler</h2><Link href="/makineler" className="text-sm underline">Tümü ({latest.total})</Link></div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>li]:relative">{latest.items.map((m) => <MachineCard key={m.id} m={m} />)}</ul>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[["Gizli müşteri", "Firma adınız teklif kabulüne kadar paylaşılmaz."],
          ["Gerçek teklif", "Fiyat ve müsaitlik yalnız firmalardan gelir; sistem fiyat uydurmaz."],
          ["Kayıtlı iş", "Kabul, rezervasyon ve iş durumu kayıt altında; çift rezervasyon engellenir."]].map(([t, d]) => (
          <div key={t} className="card"><h2 className="font-semibold">{t}</h2><p className="muted mt-1">{d}</p></div>
        ))}
      </section>
    </div>
  );
}
