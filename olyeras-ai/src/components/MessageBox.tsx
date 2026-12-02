"use client";
import { useActionState, useRef, useEffect } from "react";
import { postMessageAction } from "@/app/actions";
export function MessageBox({ threadId, requestId, accepted }: { threadId: number; requestId: number; accepted: boolean }) {
  const [s, a, p] = useActionState(postMessageAction, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (s?.ok) ref.current?.reset(); }, [s]);
  return (
    <form ref={ref} action={a} className="space-y-2">
      <input type="hidden" name="threadId" value={threadId} /><input type="hidden" name="requestId" value={requestId} />
      <label htmlFor="msg" className="sr-only">Mesaj</label>
      <textarea id="msg" name="body" required maxLength={2000} className="input min-h-20" placeholder="Soru sorun: zemin, erişim, ataşman, saat…" />
      {!accepted && <p className="muted">Telefon, e-posta ve IBAN teklif kabulüne kadar otomatik gizlenir.</p>}
      {s?.error && <p role="alert" className="text-bad">{s.error}</p>}{s?.ok && <p role="status" className="text-ok">{s.ok}</p>}
      <button className="btn" disabled={p}>Gönder</button>
    </form>
  );
}
