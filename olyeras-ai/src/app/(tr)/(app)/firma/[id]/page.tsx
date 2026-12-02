import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCompanyPublic } from "@/lib/db/catalog";
import { searchMachines } from "@/lib/db/catalog";
import { MachineCard } from "@/components/MachineCard";

export const dynamic = "force-dynamic";
async function load(id: string) { const n = Number(id); return Number.isInteger(n) && n > 0 ? getCompanyPublic(n) : null; }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const c = await load((await params).id); return c ? { title: `${c.legal_name} · ${c.district}` } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const c = await load((await params).id);
  if (!c) notFound();
  const { items: machines, total } = await searchMachines({ companyId: c.id, pageSize: 200 });
  const stats: [string, string][] = [["Yayındaki makine", String(total)], ["Tamamlanan iş", String(c.completed_jobs)],
    ["Değerlendirme", c.review_count ? `★ ${c.review_avg} (${c.review_count})` : "Henüz yok"], ["Üyelik", new Date(c.created_at).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })]];
  return (
    <div className="space-y-6">
      <header className="card">
        <p className="text-xs text-steel">{c.sector ?? "Hizmet sağlayıcı"} · {c.district}, {c.city}</p>
        <h1 className="text-2xl font-bold">{c.legal_name}</h1>
        <p className={c.verified ? "text-ok" : "muted"}>{c.verified ? "Belgeleri doğrulanmış firma" : "Belge doğrulaması bekliyor"}</p>
        {c.about && <p className="mt-3 whitespace-pre-line">{c.about}</p>}
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="rounded-lg bg-paper p-3"><dt className="text-xs text-steel">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      </header>
      <section aria-labelledby="filo"><h2 id="filo" className="mb-3 text-lg font-semibold">Filo</h2>
        {machines.length ? <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>li]:relative">{machines.map((m) => <MachineCard key={m.id} m={m} />)}</ul> : <p className="muted">Yayında makine yok.</p>}
      </section>
      <section className="card" aria-labelledby="yorum"><h2 id="yorum" className="mb-2 font-semibold">Değerlendirmeler</h2>
        {c.reviews.length ? <ul className="divide-y divide-line">{c.reviews.map((r: { score: number; comment: string | null; created_at: string }, i: number) => <li key={i} className="py-2"><span className="font-semibold">★ {r.score}</span> <span className="muted">{new Date(r.created_at).toLocaleDateString("tr-TR")}</span>{r.comment && <p>{r.comment}</p>}</li>)}</ul>
          : <p className="muted">Değerlendirmeler yalnız platformda tamamlanan işlerden sonra yazılabilir.</p>}
      </section>
      <Link href="/makineler" className="btn-ghost">Tüm makineler</Link>
    </div>
  );
}
