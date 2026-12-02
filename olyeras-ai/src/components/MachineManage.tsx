"use client";
import { useActionState } from "react";
import { updateMachineAction, addBlockAction } from "@/app/actions";

export function MachineEditForm({ id, title, description, dailyRate, publicListing, active }:
  { id: number; title: string; description: string; dailyRate: string; publicListing: boolean; active: boolean }) {
  const [s, a, p] = useActionState(updateMachineAction, undefined);
  return (
    <form action={a} className="grid gap-3">
      <input type="hidden" name="machineId" value={id} />
      <div><label className="label" htmlFor="e-t">Başlık</label><input id="e-t" name="title" defaultValue={title} maxLength={120} className="input" /></div>
      <div><label className="label" htmlFor="e-d">Açıklama</label><textarea id="e-d" name="description" defaultValue={description} maxLength={4000} className="input min-h-24" /></div>
      <div className="max-w-xs"><label className="label" htmlFor="e-r">Günlük liste fiyatı (TL, KDV hariç)</label><input id="e-r" name="dailyRate" defaultValue={dailyRate} inputMode="decimal" className="input" /></div>
      <label className="flex items-center gap-2"><input type="checkbox" name="publicListing" defaultChecked={publicListing} /> Katalogda yayınla</label>
      <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={active} /> Makine aktif (teklif verilebilir)</label>
      {s?.error && <p role="alert" className="text-bad">{s.error}</p>}{s?.ok && <p role="status" className="text-ok">{s.ok}</p>}
      <button className="btn w-fit" disabled={p}>Kaydet</button>
    </form>
  );
}
export function BlockForm({ id }: { id: number }) {
  const [s, a, p] = useActionState(addBlockAction, undefined);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form action={a} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="machineId" value={id} />
      <div><label className="label" htmlFor="b-f">Başlangıç</label><input id="b-f" name="from" type="date" min={today} required className="input" /></div>
      <div><label className="label" htmlFor="b-t">Bitiş (dahil)</label><input id="b-t" name="to" type="date" min={today} required className="input" /></div>
      <div><label className="label" htmlFor="b-r">Neden</label><select id="b-r" name="reason" className="input"><option value="bakim">Bakım</option><option value="dis_is">Dış iş</option><option value="diger">Diğer</option></select></div>
      <button className="btn-ghost" disabled={p}>Günleri kapat</button>
      {s?.error && <p role="alert" className="w-full text-bad">{s.error}</p>}{s?.ok && <p role="status" className="w-full text-ok">{s.ok}</p>}
    </form>
  );
}
