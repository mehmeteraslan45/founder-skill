"use client";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/app/actions";

export function LoginForm({ next = "/panel" }: { next?: string }) {
  const [s, a, p] = useActionState(loginAction, undefined);
  return (
    <form action={a} className="card max-w-md space-y-4">
      <input type="hidden" name="next" value={next} />
      <div><label className="label" htmlFor="email">E-posta</label><input id="email" name="email" type="email" autoComplete="email" required className="input" /></div>
      <div><label className="label" htmlFor="password">Şifre</label><input id="password" name="password" type="password" autoComplete="current-password" required className="input" /></div>
      {s?.error && <p role="alert" className="text-bad">{s.error}</p>}
      <button className="btn w-full" disabled={p}>Giriş yap</button>
    </form>
  );
}

export function RegisterForm({ next = "/panel" }: { next?: string }) {
  const [s, a, p] = useActionState(registerAction, undefined);
  return (
    <form action={a} className="card grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="next" value={next} />
      <div className="sm:col-span-2"><label className="label" htmlFor="legalName">Firma unvanı *</label><input id="legalName" name="legalName" required className="input" /></div>
      <div><label className="label" htmlFor="kind">Hesap türü *</label>
        <select id="kind" name="kind" className="input" defaultValue="musteri">
          <option value="musteri">Hizmet alan (inşaat, otel…)</option><option value="tedarikci">Hizmet veren (makine, hafriyat, nakliye)</option><option value="her_ikisi">Her ikisi</option>
        </select></div>
      <div><label className="label" htmlFor="sector">Sektör</label>
        <select id="sector" name="sector" className="input" defaultValue="insaat">
          {["insaat","hafriyat","nakliye","malzeme","taseron","otel","diger"].map((x) => <option key={x} value={x}>{x}</option>)}
        </select></div>
      <div><label className="label" htmlFor="taxNo">Vergi no</label><input id="taxNo" name="taxNo" inputMode="numeric" maxLength={11} className="input" /></div>
      <div><label className="label" htmlFor="district">İlçe</label><input id="district" name="district" defaultValue="Didim" className="input" /></div>
      <div><label className="label" htmlFor="fullName">Yetkili adı soyadı *</label><input id="fullName" name="fullName" required className="input" autoComplete="name" /></div>
      <div><label className="label" htmlFor="phone">Telefon</label><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" /></div>
      <div><label className="label" htmlFor="email">E-posta *</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>
      <div><label className="label" htmlFor="password">Şifre * (en az 10 karakter)</label><input id="password" name="password" type="password" minLength={10} required className="input" autoComplete="new-password" /></div>
      <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="kvkkAck" required /> <span>KVKK aydınlatma metnini okudum. (Taslak metin hukuki onay bekliyor.) *</span></label>
      <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="marketingOptIn" /> <span>Kampanya ve duyuru iletileri almak istiyorum (isteğe bağlı, İYS).</span></label>
      {s?.error && <p role="alert" className="text-bad sm:col-span-2">{s.error}</p>}
      <button className="btn sm:col-span-2" disabled={p}>Kaydı tamamla</button>
    </form>
  );
}
