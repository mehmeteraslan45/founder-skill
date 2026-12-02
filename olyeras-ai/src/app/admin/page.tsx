import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { adminOverview } from "@/lib/db/repo";
import { formatTL } from "@/lib/domain/money";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yönetim" };

export default async function Admin() {
  const u = await requireUser();
  if (!u.isAdmin) notFound();
  const { kpi, requests, commissions } = await adminOverview(u);
  const tiles: [string, string][] = [["Firma", kpi.companies], ["Tedarikçi", kpi.suppliers], ["Makine", kpi.machines], ["Talep", kpi.requests],
    ["Teklif", kpi.offers], ["Kabul edilen iş", kpi.deals], ["İşlem hacmi (KDV hariç)", formatTL(BigInt(kpi.gmv_kurus))], ["Komisyon tahakkuku", formatTL(BigInt(kpi.commission_kurus))]];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Yönetim paneli</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{tiles.map(([l, v]) => <div key={l} className="card"><p className="muted">{l}</p><p className="text-xl font-bold">{v}</p></div>)}</div>
      <section className="card overflow-x-auto"><h2 className="mb-2 font-semibold">Son talepler</h2>
        <table className="w-full text-sm"><thead className="text-left text-steel"><tr><th>#</th><th>Tür</th><th>Durum</th><th>Konum</th><th>Müşteri</th></tr></thead>
          <tbody>{requests.map((r) => <tr key={r.id} className="border-t border-line"><td className="py-2"><a className="underline" href={`/talep/${r.id}`}>{r.id}</a></td><td>{r.type}</td><td>{r.status}</td><td>{r.location_text}</td><td>{r.customer}</td></tr>)}</tbody></table></section>
      <section className="card overflow-x-auto"><h2 className="mb-2 font-semibold">Komisyonlar</h2>
        <table className="w-full text-sm"><thead className="text-left text-steel"><tr><th>#</th><th>Tedarikçi</th><th>Tutar</th><th>KDV</th><th>Durum</th><th>Vade</th></tr></thead>
          <tbody>{commissions.map((c) => <tr key={c.id} className="border-t border-line"><td className="py-2">{c.id}</td><td>{c.supplier}</td><td>{formatTL(BigInt(c.amount_kurus))}</td><td>{formatTL(BigInt(c.vat_kurus))}</td><td>{c.status}</td><td>{c.due_on ? new Date(c.due_on).toLocaleDateString("tr-TR") : "-"}</td></tr>)}</tbody></table></section>
    </div>
  );
}
