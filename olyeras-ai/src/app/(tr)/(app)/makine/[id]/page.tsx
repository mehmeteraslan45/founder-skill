import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMachinePublic, busyDays, searchMachines } from "@/lib/db/catalog";
import { currentUser } from "@/lib/session";
import { formatTL } from "@/lib/domain/money";
import { CategoryIcon } from "@/components/CategoryIcon";
import { MachineCard, machineTitle } from "@/components/MachineCard";
import { MachineRequestForm } from "@/components/MachineRequestForm";
import { FavoriteButton } from "@/components/EngagementButtons";
import { listPhotos, isFavorite } from "@/lib/db/engagement";

export const dynamic = "force-dynamic";
async function load(id: string) { const n = Number(id); return Number.isInteger(n) && n > 0 ? getMachinePublic(n) : null; }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const m = await load((await params).id);
  return m ? { title: `${machineTitle(m)} kiralık · ${m.district}`, description: `${m.category_name}, ${m.district}. ${m.with_operator ? "Operatörlü. " : ""}Müsaitlik takvimi ve teklif isteme.` } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = await load(id);
  if (!m) notFound();
  const [busy, u, similar, photos] = await Promise.all([busyDays(m.id, 35), currentUser(), searchMachines({ category: m.category_slug }), listPhotos(m.id)]);
  const fav = await isFavorite(u, m.id);
  const own = u?.companyId === m.company_id;
  const days = Array.from({ length: 35 }, (_, i) => new Date(Date.now() + i * 86400000).toISOString().slice(0, 10));
  const specs = Object.entries((m.specs ?? {}) as Record<string, unknown>);
  const rows: [string, string | null][] = [["Kategori", m.category_name], ["Marka", m.brand], ["Model", m.model], ["Model yılı", m.year ? String(m.year) : null],
    ["Kapasite", m.capacity_value ? `${Number(m.capacity_value).toLocaleString("tr-TR")} ${m.capacity_unit ?? ""}` : null],
    ["Çalışma ağırlığı", m.operating_weight_kg ? `${m.operating_weight_kg.toLocaleString("tr-TR")} kg` : null],
    ["Operatör", m.with_operator ? "Operatörlü verilebilir" : "Operatörsüz"], ["Konum", `${m.neighborhood ? m.neighborhood + ", " : ""}${m.district}`],
    ...specs.map(([k, v]) => [k, String(v)] as [string, string])];

  return (
    <div className="space-y-6">
      <nav aria-label="Konum" className="muted"><Link className="underline" href="/makineler">Makineler</Link> / <Link className="underline" href={`/makineler/kategori/${m.category_slug}`}>{m.category_name}</Link></nav>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <header className="flex items-start gap-4">
            <CategoryIcon slug={m.category_slug} size={64} />
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">{machineTitle(m)}</h1>
              <p className="muted">{m.category_name} · {m.district} · ilan güncelleme {new Date(m.updated_at).toLocaleDateString("tr-TR")}</p>
              <div className="mt-2"><FavoriteButton machineId={m.id} active={fav} back={`/makine/${m.id}`} /></div>
              <p className="mt-2 text-xl font-bold">{m.daily_rate_kurus ? <>{formatTL(BigInt(m.daily_rate_kurus))} <span className="text-sm font-normal text-steel">/ gün, firmanın liste fiyatı, KDV hariç</span></> : "Fiyat teklif ile"}</p>
            </div>
          </header>
          {photos.length > 0 && (
            <section aria-label="Fotoğraflar" className="space-y-2">
              <img src={`/foto/${photos[0].storage_key}`} alt={`${machineTitle(m)} fotoğrafı`} className="aspect-[16/10] w-full rounded-xl border border-line object-cover" />
              {photos.length > 1 && <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">{photos.slice(1).map((p, i) => (
                <li key={p.id}><a href={`/foto/${p.storage_key}`} target="_blank" rel="noopener"><img src={`/foto/${p.storage_key}`} alt={`Fotoğraf ${i + 2}`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" /></a></li>))}</ul>}
            </section>)}
          <section className="card" aria-labelledby="ozellik"><h2 id="ozellik" className="mb-3 font-semibold">Teknik bilgiler</h2>
            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">{rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-line py-1.5 text-sm"><dt className="text-steel">{k}</dt><dd className="text-right font-medium">{v}</dd></div>))}</dl>
            {m.description && <p className="mt-4 whitespace-pre-line">{m.description}</p>}
            {m.needs_operator_cert && <p className="muted mt-4">Bu makine sınıfında operatör mesleki yeterlilik belgesi gerekir. Belge ve İSG koşullarını iş öncesi firmayla teyit edin; platform bu konuda karar vermez.</p>}
          </section>
          <section className="card" aria-labelledby="takvim"><h2 id="takvim" className="mb-1 font-semibold">Müsaitlik (önümüzdeki 5 hafta)</h2>
            <p className="muted mb-3">Firmanın takvimine göre. Kesin müsaitlik teklifle teyit edilir.</p>
            <ol className="grid grid-cols-7 gap-1 text-center text-xs">{days.map((d) => { const b = busy.includes(d); const dt = new Date(d + "T00:00:00Z"); return (
              <li key={d} className={`rounded py-2 ${b ? "bg-bad/10 text-bad line-through" : "bg-ok/10 text-ok"}`} title={b ? "Dolu" : "Müsait"}>
                <span className="block text-[10px] text-steel">{dt.toLocaleDateString("tr-TR", { weekday: "short", timeZone: "UTC" })}</span>{dt.getUTCDate()}<span className="sr-only">{b ? " dolu" : " müsait"}</span></li>); })}</ol>
          </section>
        </div>
        <aside className="space-y-4">
          <div className="card p-4">
            {own ? <><p className="font-semibold">Bu sizin ilanınız.</p><Link href="/panel" className="btn-ghost mt-3 w-full">Panelde yönet</Link></>
              : <MachineRequestForm machineId={m.id} defaultLocation={`${m.district}`} busy={busy} withOperator={m.with_operator} loggedIn={!!u} returnTo={`/makine/${m.id}`} />}
          </div>
          <div className="card p-4">
            <p className="text-xs text-steel">İlan sahibi</p>
            <Link href={`/firma/${m.company_id}`} className="font-semibold underline">{m.company_name}</Link>
            <p className="muted">{m.company_verified ? "Belgeleri doğrulanmış firma" : "Belge doğrulaması bekliyor"}</p>
            <p className="muted mt-2">Telefon ve e-posta, teklif kabul edildiğinde iki tarafa da açılır.</p>
          </div>
        </aside>
      </div>
      {similar.items.filter((x) => x.id !== m.id).length > 0 && (
        <section aria-labelledby="benzer"><h2 id="benzer" className="mb-3 text-lg font-semibold">Benzer makineler</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>li]:relative">{similar.items.filter((x) => x.id !== m.id).slice(0, 3).map((x) => <MachineCard key={x.id} m={x} />)}</ul></section>)}
    </div>
  );
}
