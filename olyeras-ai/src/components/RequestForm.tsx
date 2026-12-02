"use client";
import { useActionState, useState, useTransition } from "react";
import { analyzeAction, createRequestAction } from "@/app/actions";
import type { ParsedRequest } from "@/lib/ai/types";

type Cat = { id: number; slug: string; name: string };

export function RequestForm({ categories, loggedIn }: { categories: Cat[]; loggedIn: boolean }) {
  const [state, formAction, pending] = useActionState(createRequestAction, undefined);
  const [raw, setRaw] = useState("");
  const [ai, setAi] = useState<ParsedRequest | null>(null);
  const [analyzing, startAnalyze] = useTransition();
  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [f, setF] = useState({ type: "kiralama", categoryId: "", locationText: "", durationDays: "", volumeM3: "", withOperator: true });

  function analyze() {
    startAnalyze(async () => {
      const r = await analyzeAction(raw);
      setAi(r);
      // Göreli tarih ipucu (bugün/yarın/haftaya) tarihe çevrilir; diğerleri kullanıcıya bırakılır
      const rel: Record<string, number> = { "bugün": 0, "bugun": 0, "yarın": 1, "yarin": 1, "haftaya": 7 };
      if (r.startHint && r.startHint in rel) setStartDate(new Date(Date.now() + rel[r.startHint] * 86400000).toISOString().slice(0, 10));
      setF((p) => ({
        ...p,
        type: r.type ?? p.type,
        categoryId: r.categorySlug ? String(categories.find((c) => c.slug === r.categorySlug)?.id ?? "") : p.categoryId,
        locationText: r.locationText ? `${r.locationText}, Didim` : p.locationText,
        durationDays: r.durationDays ? String(r.durationDays) : p.durationDays,
        volumeM3: r.volumeM3 ? String(r.volumeM3) : p.volumeM3,
        withOperator: r.withOperator ?? p.withOperator,
      }));
    });
  }
  return (
    <div className="card space-y-5">
      <div>
        <label htmlFor="raw" className="label">İhtiyacınızı kendi cümlenizle yazın</label>
        <textarea id="raw" className="input min-h-24" maxLength={2000} value={raw} onChange={(e) => setRaw(e.target.value)}
          placeholder="Örn: Yarın Altınkum'da 3 gün operatörlü mini ekskavatör lazım" />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-ghost" onClick={analyze} disabled={analyzing || raw.trim().length < 4}>
            {analyzing ? "Analiz ediliyor…" : "Formu otomatik doldur"}
          </button>
          <span className="muted">Telefon, e-posta gibi kişisel bilgiler analizden önce maskelenir.</span>
        </div>
        {ai && (
          <div className="mt-3 rounded-lg bg-paper p-3 text-sm" role="status">
            <p>Doldurulan alanları kontrol edin. Güven: %{Math.round(ai.confidence * 100)}</p>
            {ai.questions.length > 0 && <ul className="mt-1 list-disc pl-5 text-ink-2">{ai.questions.map((q) => <li key={q}>{q}</li>)}</ul>}
          </div>
        )}
      </div>

      <form action={formAction} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="rawText" value={raw} /><input type="hidden" name="aiParsed" value={ai ? "1" : "0"} />
        <fieldset className="sm:col-span-2">
          <legend className="label">Talep türü</legend>
          <div className="flex flex-wrap gap-2">
            {[["kiralama", "Makine kiralama"], ["hafriyat", "Hafriyat"], ["nakliye", "Nakliye / lowbed"]].map(([v, l]) => (
              <label key={v} className={`btn-ghost cursor-pointer ${f.type === v ? "border-ink ring-2 ring-signal" : ""}`}>
                <input type="radio" name="type" value={v} className="sr-only" checked={f.type === v} onChange={() => setF({ ...f, type: v })} />{l}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="categoryId" className="label">Makine</label>
          <select id="categoryId" name="categoryId" className="input" value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })}>
            <option value="">{f.type === "hafriyat" ? "Firma önersin" : "Seçin"}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="locationText" className="label">Konum *</label>
          <input id="locationText" name="locationText" className="input" required value={f.locationText}
            onChange={(e) => setF({ ...f, locationText: e.target.value })} placeholder="Mahalle, Didim" />
        </div>
        <div>
          <label htmlFor="startDate" className="label">Başlangıç *</label>
          <input id="startDate" name="startDate" type="date" min={today} className="input" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        {f.type === "hafriyat" ? (
          <div>
            <label htmlFor="volumeM3" className="label">Tahmini hacim (m³)</label>
            <input id="volumeM3" name="volumeM3" inputMode="decimal" className="input" value={f.volumeM3} onChange={(e) => setF({ ...f, volumeM3: e.target.value })} />
          </div>
        ) : (
          <div>
            <label htmlFor="durationDays" className="label">Süre (gün)</label>
            <input id="durationDays" name="durationDays" inputMode="numeric" className="input" value={f.durationDays} onChange={(e) => setF({ ...f, durationDays: e.target.value })} />
          </div>
        )}
        {f.type === "hafriyat" && (
          <div className="sm:col-span-2">
            <label htmlFor="dumpSite" className="label">Döküm sahası (biliniyorsa)</label>
            <input id="dumpSite" name="dumpSite" className="input" />
          </div>
        )}
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" name="withOperator" checked={f.withOperator} onChange={(e) => setF({ ...f, withOperator: e.target.checked })} /> Operatörlü
        </label>
        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">İş tanımı *</label>
          <textarea id="description" name="description" className="input min-h-20" required defaultValue="" placeholder="Zemin durumu, erişim, saat kısıtı vb." />
        </div>
        {state?.error && <p className="text-bad sm:col-span-2" role="alert">{state.error}</p>}
        <div className="sm:col-span-2">
          <button className="btn w-full sm:w-auto" disabled={pending}>{loggedIn ? "Teklif topla" : "Giriş yapıp teklif topla"}</button>
          <p className="muted mt-2">Talebiniz uygun firmalara iletilir; firma adınız teklif kabulüne kadar gizli kalır.</p>
        </div>
      </form>
    </div>
  );
}
