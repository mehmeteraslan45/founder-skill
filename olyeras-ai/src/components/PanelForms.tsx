"use client";
import { useActionState } from "react";
import { addMachineAction, submitOfferAction } from "@/app/actions";

export function MachineForm({ categories }: { categories: { id: number; name: string }[] }) {
  const [s, a, p] = useActionState(addMachineAction, undefined);
  return (
    <form action={a} className="grid gap-3 sm:grid-cols-3">
      <div className="sm:col-span-3"><label className="label" htmlFor="m-cat">Kategori *</label>
        <select id="m-cat" name="categoryId" className="input" required>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div className="sm:col-span-3"><label className="label" htmlFor="m-title">İlan başlığı</label><input id="m-title" name="title" maxLength={120} className="input" placeholder="Örn: Operatörlü 3,5 ton mini ekskavatör, kırıcı ataşmanlı" /></div>
      <div><label className="label" htmlFor="m-brand">Marka</label><input id="m-brand" name="brand" className="input" /></div>
      <div><label className="label" htmlFor="m-model">Model</label><input id="m-model" name="model" className="input" /></div>
      <div><label className="label" htmlFor="m-year">Yıl</label><input id="m-year" name="year" inputMode="numeric" className="input" /></div>
      <div><label className="label" htmlFor="m-cap">Kapasite</label><input id="m-cap" name="capacityValue" inputMode="decimal" className="input" /></div>
      <div><label className="label" htmlFor="m-unit">Birim</label><input id="m-unit" name="capacityUnit" placeholder="ton / m³" className="input" /></div>
      <div><label className="label" htmlFor="m-rate">Günlük liste fiyatı (TL, ops.)</label><input id="m-rate" name="dailyRate" inputMode="decimal" className="input" /></div>
      <div><label className="label" htmlFor="m-dist">İlçe</label><input id="m-dist" name="district" defaultValue="Didim" className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="m-nb">Mahalle (isteğe bağlı)</label><input id="m-nb" name="neighborhood" className="input" /></div>
      <div className="sm:col-span-3"><label className="label" htmlFor="m-desc">Açıklama</label><textarea id="m-desc" name="description" maxLength={4000} className="input min-h-20" placeholder="Ataşmanlar, uygun işler, çalışma koşulları" /></div>
      <label className="flex items-center gap-2"><input type="checkbox" name="withOperator" defaultChecked /> Operatörlü verilebilir</label>
      <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" name="publicListing" defaultChecked /> Katalogda yayınla (telefonunuz gösterilmez)</label>
      {s?.error && <p role="alert" className="text-bad sm:col-span-3">{s.error}</p>}
      {s?.ok && <p role="status" className="text-ok sm:col-span-3">{s.ok}</p>}
      <button className="btn sm:col-span-3 sm:w-fit" disabled={p}>Makine ekle</button>
    </form>
  );
}

export function OfferForm({ requestId, machines, defaultDate }: { requestId: number; machines: { id: number; label: string }[]; defaultDate: string }) {
  const [s, a, p] = useActionState(submitOfferAction, undefined);
  return (
    <form action={a} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <input type="hidden" name="requestId" value={requestId} />
      <div><label className="label" htmlFor="o-m">Makine</label>
        <select id="o-m" name="machineId" className="input"><option value="">Belirtmeden</option>{machines.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></div>
      <div><label className="label" htmlFor="o-p">Toplam fiyat, KDV hariç (TL) *</label><input id="o-p" name="price" required inputMode="decimal" className="input" placeholder="60.000" /></div>
      <div><label className="label" htmlFor="o-d">Başlayabileceği tarih *</label><input id="o-d" name="availableFrom" type="date" required defaultValue={defaultDate} className="input" /></div>
      <div><label className="label" htmlFor="o-l">Hazırlık süresi (gün)</label><input id="o-l" name="leadTimeDays" inputMode="numeric" defaultValue={0} className="input" /></div>
      <div><label className="label" htmlFor="o-t">Ödeme vadesi (gün)</label><input id="o-t" name="paymentTermDays" inputMode="numeric" defaultValue={0} className="input" /></div>
      <div className="flex flex-col justify-end gap-1 text-sm">
        <label className="flex gap-2"><input type="checkbox" name="includesFuel" /> Yakıt dahil</label>
        <label className="flex gap-2"><input type="checkbox" name="includesTransport" /> Nakliye dahil</label>
      </div>
      <div className="sm:col-span-2"><label className="label" htmlFor="o-n">Not</label><textarea id="o-n" name="note" className="input" maxLength={1000} /></div>
      {s?.error && <p role="alert" className="text-bad sm:col-span-2">{s.error}</p>}
      {s?.ok && <p role="status" className="text-ok sm:col-span-2">{s.ok}</p>}
      <button className="btn sm:col-span-2 sm:w-fit" disabled={p}>Teklif ver</button>
    </form>
  );
}
