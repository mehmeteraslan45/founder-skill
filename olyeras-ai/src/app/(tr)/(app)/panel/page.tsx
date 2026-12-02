import Link from "next/link";
import { requireUser } from "@/lib/session";
import * as repo from "@/lib/db/repo";
import { MachineForm } from "@/components/PanelForms";
import { listSavedSearches, unreadCount } from "@/lib/db/engagement";
import { openSavedSearchAction, deleteSearchAction } from "@/app/actions";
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
  const [saved, unread] = await Promise.all([listSavedSearches(u), unreadCount(u)]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><h1 className="text-2xl font-bold">{u.companyName}</h1><p className="muted">{u.fullName}</p></div>
        <div className="flex flex-wrap gap-2"><Link className="btn-ghost" href="/favoriler">Favoriler</Link><Link className="btn-ghost" href="/hesap">Hesap güvenliği</Link></div>
      </div>
      {unread > 0 && <p role="status" className="card border-signal font-medium">{unread} okunmamış mesajınız var. İlgili talebin "Mesajlar" bölümüne bakın.</p>}
      {saved.length > 0 && (
        <section className="card">
          <h2 className="text-lg font-semibold">Kayıtlı aramalar</h2>
          <ul className="mt-2 divide-y divide-line">{saved.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <form action={openSavedSearchAction}><input type="hidden" name="id" value={x.id} /><button className="font-medium underline">{x.label}</button></form>
              <span className="flex items-center gap-3 text-sm"><span className="muted">{x.total} ilan</span>{x.fresh > 0 && <span className="rounded-full bg-signal px-2 py-0.5 text-xs font-semibold text-signal-ink">{x.fresh} yeni</span>}
                <form action={deleteSearchAction}><input type="hidden" name="id" value={x.id} /><button className="text-bad underline">Sil</button></form></span>
            </li>))}</ul>
        </section>)}
      {customer && (
        <section className="card">
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Taleplerim</h2><Link href="/kiralama" className="btn">Yeni talep</Link></div>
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
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-steel"><tr><th className="py-2">Kategori</th><th>Marka/Model</th><th>Yıl</th><th>Günlük</th><th></th></tr></thead>
              <tbody>{machines.map((m) => <tr key={m.id} className="border-t border-line"><td className="py-2"><a className="underline" href={`/panel/makine/${m.id}`}>{m.category}</a></td><td>{[m.brand, m.model].filter(Boolean).join(" ") || "-"}</td><td>{m.year ?? "-"}</td><td>{m.daily_rate_kurus ? formatTL(BigInt(m.daily_rate_kurus)) : "-"}</td><td><a className="btn-ghost px-3 py-1 text-xs" href={`/panel/makine/${m.id}`}>Yönet</a></td></tr>)}</tbody></table></div>)}
          <MachineForm categories={cats} />
        </section>
      </>)}
    </div>
  );
}
