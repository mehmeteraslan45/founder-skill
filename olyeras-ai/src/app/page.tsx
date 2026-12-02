import { RequestForm } from "@/components/RequestForm";
import { listCategories } from "@/lib/db/repo";
import { currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [cats, u] = await Promise.all([listCategories(), currentUser()]);
  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold text-steel">Didim pilot bölgesi</p>
        <h1 className="mt-1 text-3xl font-bold leading-tight sm:text-4xl">İş makinesi, hafriyat ve nakliye için<br className="hidden sm:block" /> tek talep, karşılaştırmalı teklif.</h1>
        <p className="mt-3 max-w-2xl text-ink-2">Ne lazım olduğunu yazın. Talebiniz yapılandırılır, bölgedeki firmalara gider; teklifleri fiyat, başlangıç ve vade ile yan yana görürsünüz.</p>
      </section>
      <RequestForm categories={cats} loggedIn={!!u} />
      <section className="grid gap-3 sm:grid-cols-3">
        {[["Gizli müşteri", "Firma adınız teklif kabulüne kadar paylaşılmaz."],
          ["Gerçek teklif", "Fiyat ve müsaitlik yalnız firmalardan gelir; sistem fiyat uydurmaz."],
          ["Kayıtlı iş", "Kabul, rezervasyon ve iş durumu kayıt altında; çift rezervasyon engellenir."]].map(([t, d]) => (
          <div key={t} className="card"><h2 className="font-semibold">{t}</h2><p className="muted mt-1">{d}</p></div>
        ))}
      </section>
    </div>
  );
}
