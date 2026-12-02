"use client";
import { useActionState, useState, useTransition } from "react";
import { mfaVerifyAction, beginTotpAction, confirmTotpAction, disableTotpAction } from "@/app/actions";

export function MfaForm({ next }: { next: string }) {
  const [s, a, p] = useActionState(mfaVerifyAction, undefined);
  return (
    <form action={a} className="card max-w-md space-y-4">
      <input type="hidden" name="next" value={next} />
      <div><label className="label" htmlFor="code">Doğrulama uygulamasındaki 6 haneli kod</label>
        <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus className="input text-center text-2xl tracking-[0.4em]" /></div>
      {s?.error && <p role="alert" className="text-bad">{s.error}</p>}
      <button className="btn w-full" disabled={p}>Doğrula</button>
    </form>
  );
}

export function TotpSetup({ enabled }: { enabled: boolean }) {
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [pending, start] = useTransition();
  const [cs, ca, cp] = useActionState(confirmTotpAction, undefined);
  const [ds, da, dp] = useActionState(disableTotpAction, undefined);
  if (enabled || cs?.ok) return (
    <div className="space-y-3">
      <p className="font-medium text-ok">{cs?.ok ?? "İki aşamalı doğrulama açık."}</p>
      <form action={da} className="flex flex-wrap items-end gap-2">
        <div><label className="label" htmlFor="dcode">Kapatmak için güncel kod</label><input id="dcode" name="code" inputMode="numeric" maxLength={6} required className="input w-40" /></div>
        <button className="btn-ghost" disabled={dp}>Kapat</button>
      </form>
      {ds?.error && <p role="alert" className="text-bad">{ds.error}</p>}{ds?.ok && <p role="status">{ds.ok}</p>}
    </div>);
  return (
    <div className="space-y-3">
      {!setup ? <button className="btn" disabled={pending} onClick={() => start(async () => setSetup(await beginTotpAction()))}>Kurulumu başlat</button> : (<>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>Telefonunuzda bir doğrulama uygulaması açın (Google Authenticator, Microsoft Authenticator, 1Password vb.).</li>
          <li>"Anahtarı elle gir" seçeneğiyle aşağıdaki anahtarı ekleyin (hesap: OLYERAS AI, zaman bazlı).</li>
          <li>Uygulamanın gösterdiği 6 haneli kodu girin.</li>
        </ol>
        <p className="rounded-lg bg-paper p-3 font-mono text-sm break-all" aria-label="Gizli anahtar">{setup.secret.replace(/(.{4})/g, "$1 ").trim()}</p>
        <p className="muted break-all text-xs">Uygulama bağlantı destekliyorsa: <a className="underline" href={setup.uri}>otpauth bağlantısı</a></p>
        <form action={ca} className="flex flex-wrap items-end gap-2">
          <div><label className="label" htmlFor="ccode">Kod</label><input id="ccode" name="code" inputMode="numeric" maxLength={6} required className="input w-40" /></div>
          <button className="btn" disabled={cp}>Etkinleştir</button>
        </form>
        {cs?.error && <p role="alert" className="text-bad">{cs.error}</p>}
      </>)}
    </div>);
}
