import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import * as repo from "@/lib/db/repo";
import { rankOffers } from "@/lib/domain/ranking";
import { detectPriceAnomalies } from "@/lib/domain/anomaly";
import { formatTL, calcCommission } from "@/lib/domain/money";
import { STATUS_LABEL, type RequestStatus } from "@/lib/domain/status";
import { acceptOfferAction } from "@/app/actions";
import { OfferForm } from "@/components/PanelForms";

export const dynamic = "force-dynamic";

export default async function Talep({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hata?: string; ok?: string }> }) {
  const u = await requireUser();
  const { id } = await params; const sp = await searchParams;
  const rid = Number(id); if (!Number.isInteger(rid)) notFound();
  let req;
  try { req = await repo.getRequest(u, rid); } catch (e) { if (e instanceof repo.AuthzError) notFound(); throw e; }
  if (!req) notFound();
  const offers = await repo.listOffers(u, rid);
  const ranked = rankOffers(offers.map((o) => ({ id: Number(o.id), priceKurus: BigInt(o.price_kurus), vatBps: o.vat_bps,
    includesFuel: o.includes_fuel, includesTransport: o.includes_transport, leadTimeDays: o.lead_time_days,
    paymentTermDays: o.payment_term_days, supplierScore: o.supplier_score ? Number(o.supplier_score) : null })));
  const anomalies = detectPriceAnomalies(ranked.map((r) => r.priceKurus));
  const byId = new Map(offers.map((o) => [Number(o.id), o]));
  const isSupplier = !req.isOwner && u.companyKind !== "musteri";
  const machines = isSupplier ? (await repo.myMachines(u)).map((m) => ({ id: Number(m.id), label: `${m.category} ${m.brand ?? ""} ${m.model ?? ""}`.trim() })) : [];
  const open = ["acik", "teklif_toplaniyor"].includes(req.status);

  return (
    <div className="space-y-6">
      <div>
        <p className="muted">Talep #{req.id} · {STATUS_LABEL[req.status as RequestStatus]}</p>
        <h1 className="text-2xl font-bold">{req.category_name ?? req.type} · {req.location_text}</h1>
        <p className="muted">Başlangıç {new Date(req.start_date).toLocaleDateString("tr-TR")}
          {req.duration_days ? ` · ${req.duration_days} gün` : ""}{req.volume_m3 ? ` · ${req.volume_m3} m³` : ""} · {req.with_operator ? "Operatörlü" : "Operatörsüz"} · Müşteri: {req.customer_name}</p>
        <p className="mt-2 whitespace-pre-line">{req.description}</p>
      </div>
      {sp.hata && <p role="alert" className="card border-bad text-bad">{sp.hata}</p>}
      {sp.ok && <p role="status" className="card border-ok text-ok">Teklif kabul edildi. Rezervasyon ve iş emri oluşturuldu; tedarikçi bilgilendirilecek.</p>}

      {(req.isOwner || u.isAdmin) && (
        <section className="card">
          <h2 className="text-lg font-semibold">Teklif karşılaştırma ({ranked.length})</h2>
          {!anomalies.enoughData && ranked.length > 0 && <p className="muted mt-1">Fiyat anomali kontrolü için en az 3 teklif gerekir.</p>}
          {ranked.length === 0 ? <p className="muted mt-3">Henüz teklif yok. Firmalar 48 saat içinde teklif verebilir.</p> : (
            <ol className="mt-3 space-y-3">{ranked.map((r, i) => { const o = byId.get(r.id)!; const flag = anomalies.flags[i]; return (
              <li key={r.id} className={`rounded-lg border p-4 ${i === 0 ? "border-signal" : "border-line"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold">{i + 1}. {req.status === "teklif_kabul" || o.status === "kabul" ? o.supplier_name : `Tedarikçi ${String.fromCharCode(65 + i)}`}</span>
                  <span className="text-xl font-bold">{formatTL(r.priceKurus)} <span className="text-sm font-normal text-steel">+KDV</span></span>
                </div>
                <p className="muted">Puan {r.score} · başlangıç {new Date(o.available_from).toLocaleDateString("tr-TR")} · hazırlık {r.leadTimeDays} gün · vade {r.paymentTermDays} gün</p>
                <p className="mt-1 text-sm">{r.reasons.join(" · ")}</p>
                {flag && <p className="mt-1 text-sm font-medium text-bad">Fiyat diğer tekliflere göre {flag === "cok_dusuk" ? "olağan dışı düşük: kapsamı teyit edin" : "olağan dışı yüksek"}.</p>}
                {o.note && <p className="mt-1 text-sm text-ink-2">Not: {o.note}</p>}
                {o.status === "kabul" && <p className="mt-2 font-semibold text-ok">Kabul edildi</p>}
                {req.isOwner && open && o.status === "verildi" && (
                  <form action={acceptOfferAction} className="mt-3"><input type="hidden" name="offerId" value={r.id} /><input type="hidden" name="requestId" value={rid} />
                    <button className="btn">Bu teklifi kabul et</button></form>)}
              </li>); })}</ol>)}
          <p className="muted mt-3">Sıralama: fiyat %55, başlangıç %20, vade %10, firma puanı %15. Son karar sizindir; teknik uygunluk ve İSG koşullarını firmayla teyit edin.</p>
        </section>
      )}

      {isSupplier && (
        <section className="card space-y-3">
          <h2 className="text-lg font-semibold">Teklifim</h2>
          {offers.map((o) => <p key={o.id}>{formatTL(BigInt(o.price_kurus))} +KDV · {o.status}
            <span className="muted"> · kabulde platform hizmet bedeli: {formatTL(calcCommission(BigInt(o.price_kurus), 500).commission)} +KDV (%5, pilot)</span></p>)}
          {open ? <OfferForm requestId={rid} machines={machines} defaultDate={new Date(req.start_date).toISOString().slice(0, 10)} /> : <p className="muted">Talep teklife kapalı.</p>}
        </section>
      )}
    </div>
  );
}
