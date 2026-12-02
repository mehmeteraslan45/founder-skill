import { requireUser } from "@/lib/session";
import { totpEnabled } from "@/lib/db/repo";
import { TotpSetup } from "@/components/SecurityForms";
export const dynamic = "force-dynamic";
export const metadata = { title: "Hesap güvenliği" };
export default async function Page() {
  const u = await requireUser();
  const on = await totpEnabled(u);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hesap güvenliği</h1>
      <section className="card space-y-3">
        <h2 className="font-semibold">İki aşamalı doğrulama (TOTP)</h2>
        <p className="muted">Girişte şifreye ek olarak telefonunuzdaki uygulamanın ürettiği kod istenir.{u.isAdmin && " Yönetici hesapları için canlı ortamda zorunludur."}</p>
        <TotpSetup enabled={on} />
      </section>
    </div>
  );
}
