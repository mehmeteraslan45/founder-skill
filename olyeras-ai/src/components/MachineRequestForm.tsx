"use client";
import { useActionState, useMemo, useState } from "react";
import { createRequestAction } from "@/app/actions";

export function MachineRequestForm({ machineId, defaultLocation, busy, withOperator, loggedIn, returnTo }:
  { machineId: number; defaultLocation: string; busy: string[]; withOperator: boolean; loggedIn: boolean; returnTo: string }) {
  const [state, action, pending] = useActionState(createRequestAction, undefined);
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [days, setDays] = useState("1");
  const clash = useMemo(() => {
    const n = Math.max(1, Math.min(365, Number(days) || 1)); const s = new Date(start + "T00:00:00Z");
    for (let i = 0; i < n; i++) { const d = new Date(s.getTime() + i * 86400000).toISOString().slice(0, 10); if (busy.includes(d)) return d; }
    return null;
  }, [start, days, busy]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="type" value="kiralama" /><input type="hidden" name="targetMachineId" value={machineId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <div className="grid grid-cols-2 gap-2">
        <div><label className="label" htmlFor="r-s">Başlangıç</label><input id="r-s" name="startDate" type="date" min={today} required value={start} onChange={(e) => setStart(e.target.value)} className="input px-2" /></div>
        <div><label className="label" htmlFor="r-d">Gün</label><input id="r-d" name="durationDays" inputMode="numeric" required value={days} onChange={(e) => setDays(e.target.value)} className="input" /></div>
      </div>
      {clash && <p className="text-sm font-medium text-bad" role="status">Makine {new Date(clash).toLocaleDateString("tr-TR")} tarihinde dolu görünüyor. Talep yine de gönderilebilir; benzer firmalardan teklif almanızı öneririz.</p>}
      <div><label className="label" htmlFor="r-l">İş yeri</label><input id="r-l" name="locationText" required defaultValue={defaultLocation} className="input" /></div>
      <div><label className="label" htmlFor="r-t">İş tanımı</label><textarea id="r-t" name="description" required minLength={3} className="input min-h-20" placeholder="Ne yapılacak, zemin, erişim, saat kısıtı" /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="withOperator" defaultChecked={withOperator} /> Operatörlü</label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="broadcast" defaultChecked className="mt-1" /> <span>Benzer makinesi olan diğer firmalardan da teklif al (önerilir)</span></label>
      {state?.error && <p role="alert" className="text-bad">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{loggedIn ? "Bu makine için teklif iste" : "Giriş yapıp teklif iste"}</button>
      <p className="muted">Ücretsiz. Firma adınız teklif kabulüne kadar gizli kalır.</p>
    </form>
  );
}
