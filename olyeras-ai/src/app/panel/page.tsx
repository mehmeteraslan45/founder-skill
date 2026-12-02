import Link from "next/link";
import { requireUser } from "@/lib/session";
import * as repo from "@/lib/db/repo";
import { MachineForm } from "@/components/PanelForms";
import { formatTL } from "@/lib/domain/money";
import { STATUS_LABEL, type RequestStatus } from "@/lib/domain/status";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel" };

export default async function Panel() {
  const u = await requireUser();
  const supplier = u.companyKind !== "musteri";
  const customer = u.companyKind !== "tedarikci";
  const [mine, open, machines, cats] = await Promise.all([
    customer ? repo.listMyRequests(u) : [], supplier ? repo.listOpenRequestsForSupplier(u) : [],
    supplier ? repo.myMachines(u) : [], supplier ? repo.listCategories() : []]);
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">{u.companyName}</h1><p className="muted">{u.fullName}</p></div>
      {customer && (
        <section className="card">
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Taleplerim</h2><Link href="/" className="btn">Yeni talep</Link></div>
          {mine.length === 0 ? <p className="muted mt-3">Henüz talep yok.</p> : (
            <ul className="mt-3 divide-y divide-line">{mine.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link className="font-medium underline" href={`/talep/${r.id}`}>#{r.id} · {r.type} · {r.location_text}</Link>
                <span className="muted">{STATUS_LABEL[r.status as RequestStatus]} · {r.offer_count} teklif</span>
              </li>))}</ul>)}
        </section>
      )}
      {supplier && (<>
        <section className="card">
          <h2 className="text-lg font-semibold">Açık talepler</h2>
          {open.length === 0 ? <p className="muted mt-3">Şu an açık talep yok.</p> : (
            <ul className="mt-3 divide-y divide-line">{open.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link className="font-medium underline" href={`/talep/${r.id}`}>#{r.id} · {r.category_name ?? r.type} · {r.location_text}</Link>
                <span className="muted">{new Date(r.start_date).toLocaleDateString("tr-TR")}{r.targeted_to_me ? " · size özel" : ""}{r.already_offered ? " · teklif verildi" : ""}</span>
              </li>))}</ul>)}
        </section>
        <section className="card space-y-4">
          <h2 className="text-lg font-semibold">Makinelerim ({machines.length})</h2>
          {machines.length > 0 && (
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-steel"><tr><th className="py-2">Kategori</th><th>Marka/Model</th><th>Yıl</th><th>Günlük</th></tr></thead>
              <tbody>{machines.map((m) => <tr key={m.id} className="border-t border-line"><td className="py-2"><a className="underline" href={`/makine/${m.id}`}>{m.category}</a></td><td>{[m.brand, m.model].filter(Boolean).join(" ") || "-"}</td><td>{m.year ?? "-"}</td><td>{m.daily_rate_kurus ? formatTL(BigInt(m.daily_rate_kurus)) : "-"}</td></tr>)}</tbody></table></div>)}
          <MachineForm categories={cats} />
        </section>
      </>)}
    </div>
  );
}
