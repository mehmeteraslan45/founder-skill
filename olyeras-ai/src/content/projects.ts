// MODÜLER PROJE KAYDI: yeni sektör projesi = bu diziye bir kayıt. Sayfalar, menü, site haritası buradan beslenir.
// KURAL: Durum gerçeği yansıtır. Geliştirilmemiş bir şey "tamamlandı/canlı" gösterilmez; sahte müşteri/istatistik yok.
import type { Locale } from "@/i18n/dict";

export type Status = "pilot" | "building" | "roadmap" | "exploring";
type L = Record<Locale, string>;

export interface Module { key: string; title: L; text: L; status: Status; href?: string }
export interface Project {
  slug: L;                 // URL parçası (TR / EN)
  sector: L; title: L; summary: L; status: Status; region?: L;
  problem?: L; approach?: L; modules?: Module[]; appHref?: string;
}

export const PROJECTS: Project[] = [
  {
    slug: { tr: "insaat-ve-satinalma", en: "construction-and-procurement" },
    sector: { tr: "İnşaat ve satınalma", en: "Construction and procurement" },
    title: { tr: "OLYERAS AI İnşaat ve Satınalma Platformu", en: "OLYERAS AI Construction and Procurement Platform" },
    summary: { tr: "İş makinesi kiralama, operatör bulma, teklif karşılaştırma ve hakediş takibini tek platformda birleştiren ilk projemiz.", en: "Our first project, bringing equipment rental, operator matching, quote comparison and progress tracking into one platform." },
    status: "pilot", region: { tr: "Pilot bölge: Didim", en: "Pilot region: Didim, Türkiye" }, appHref: "/kiralama",
    problem: { tr: "Makine ve hafriyat ihtiyacı bugün telefon trafiğiyle çözülüyor; fiyatlar karşılaştırılamıyor, iş ve hakediş kaydı tutulmuyor.", en: "Equipment and earthworks needs are handled by phone; prices are hard to compare and jobs and progress payments go unrecorded." },
    approach: { tr: "Doğal dille yazılan talebi yapılandırıyor, doğrulanmış yerel firmalardan teklif topluyor, gerekçeli karşılaştırma sunuyor ve işi kayıt altına alıyoruz. Fiyat ve müsaitlik yalnız firmalardan gelir.", en: "We structure requests written in plain language, collect quotes from verified local companies, offer an explained comparison and keep the job on record. Prices and availability come only from companies." },
    modules: [
      { key: "rent", title: { tr: "YZ destekli iş makinesi kiralama", en: "AI-assisted equipment rental" }, text: { tr: "İhtiyacınızı kendi cümlenizle yazın; talep yapılandırılır, uygun firmalara gider.", en: "Describe what you need in your own words; the request is structured and routed to suitable companies." }, status: "pilot", href: "/kiralama" },
      { key: "operator", title: { tr: "Operatör ve iş makinesi bulma", en: "Operator and machine finder" }, text: { tr: "Müsaitlik takvimi, teknik özellik ve konuma göre filtrelenen makine kataloğu.", en: "A machine catalogue filtered by availability, specifications and location." }, status: "pilot", href: "/makineler" },
      { key: "quotes", title: { tr: "Otomatik teklif toplama ve karşılaştırma", en: "Automated quote collection and comparison" }, text: { tr: "Fiyat, başlangıç, vade ve kapsam yan yana; olağan dışı fiyatlar işaretlenir.", en: "Price, start date, payment terms and scope side by side; unusual prices are flagged." }, status: "pilot", href: "/kiralama" },
      { key: "progress", title: { tr: "Hakediş ve operasyon takibi", en: "Progress payments and operations" }, text: { tr: "İş emri, günlük puantaj ve müşteri onaylı hakediş tutanağı.", en: "Work orders, daily timesheets and customer-approved progress records." }, status: "building" },
      { key: "materials", title: { tr: "İnşaat malzemesi tedarik sistemi", en: "Construction materials sourcing" }, text: { tr: "Kalem kalem teklif, teslim süresi ve tedarikçi karşılaştırması.", en: "Line-by-line quotes, lead times and supplier comparison." }, status: "roadmap" },
      { key: "procurement", title: { tr: "Satınalma yönetim yazılımı", en: "Procurement management software" }, text: { tr: "Kurumlar için talep, onay akışı, bütçe ve tedarikçi yönetimi.", en: "Requests, approval flows, budgets and supplier management for organisations." }, status: "roadmap" },
      { key: "crew", title: { tr: "Usta ve taşeron bulma", en: "Tradespeople and subcontractors" }, text: { tr: "Belgeleri doğrulanmış usta ve taşeronlarla iş eşleştirme.", en: "Matching jobs with verified tradespeople and subcontractors." }, status: "roadmap" },
      { key: "voice", title: { tr: "WhatsApp ve sesli yapay zekâ", en: "WhatsApp and voice AI" }, text: { tr: "Sahadan sesli mesajla talep; KVKK ve ticari ileti kurallarına uygun bildirim.", en: "Requests by voice message from the field, with compliant notifications." }, status: "roadmap" },
    ],
  },
];

/** Gelecekte proje eklenebilecek sektörler: bugün yalnız KEŞİF alanı (proje değil). */
export const SECTORS: { key: string; title: L; text: L }[] = [
  { key: "agri", title: { tr: "Tarım", en: "Agriculture" }, text: { tr: "Üretim planlama, tedarik ve izlenebilirlikte veri odaklı araçlar.", en: "Data-driven tools for production planning, supply and traceability." } },
  { key: "hospitality", title: { tr: "Otelcilik", en: "Hospitality" }, text: { tr: "Otel satınalma ve operasyon süreçlerinde teklif ve tedarik yönetimi.", en: "Quote and supply management in hotel procurement and operations." } },
  { key: "industry", title: { tr: "Sanayi", en: "Industry" }, text: { tr: "Bakım, yedek parça ve tedarikçi süreçlerinde karar desteği.", en: "Decision support for maintenance, spare parts and supplier processes." } },
  { key: "logistics", title: { tr: "Lojistik", en: "Logistics" }, text: { tr: "Taşıma talebi eşleştirme ve rota/kapasite planlama.", en: "Transport request matching and route/capacity planning." } },
  { key: "energy", title: { tr: "Enerji", en: "Energy" }, text: { tr: "Tüketim analizi ve saha operasyonlarının dijitalleşmesi.", en: "Consumption analysis and digitalising field operations." } },
];

export const projectBySlug = (locale: Locale, slug: string) => PROJECTS.find((p) => p.slug[locale] === slug);
