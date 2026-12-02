// Kurumsal site metinleri (TR/EN). Uygulama ekranları şimdilik Türkçe (BACKLOG I-01).
// Kural: sahte müşteri, referans veya başarı istatistiği YOK. Durumlar dürüst etiketlenir.
export type Locale = "tr" | "en";
export type PlatformStatus = "pilot" | "building" | "roadmap";

export const CONTACT_EMAIL = "info@olyeras.com";
export const SITE_URL = "https://olyerasai.com";

const tr = {
  locale: "tr" as Locale, htmlLang: "tr",
  slogan: "Geleceği Birlikte Kodluyoruz.",
  meta: { title: "OLYERAS AI | Yapay zekâ destekli inşaat ve satınalma platformu", description: "OLYERAS AI; iş makinesi kiralama, operatör bulma, malzeme tedariki, teklif karşılaştırma ve hakediş takibini tek platformda yapay zekâ ile birleştiren Türk teknoloji girişimidir." },
  nav: { platforms: "Platformlar", how: "Nasıl çalışır", principles: "İlkeler", contact: "İletişim", app: "Pilot platform", login: "Giriş", register: "Firma kaydı", lang: "EN", langHref: "/en", langLabel: "English" },
  hero: { eyebrow: "Yapay zekâ · İnşaat · Satınalma", title: ["Sahadaki işi", "yapay zekâ ile", "hızlandırıyoruz."], lead: "İş makinesi, operatör, malzeme ve taşeron ihtiyacını tek talepte topluyor; doğrulanmış firmalardan teklifleri karşılaştırıyor, işi ve hakedişi kayıt altına alıyoruz.", primary: "Pilot platformu incele", secondary: "Bize ulaşın", note: "İlk pilot bölge: Didim. Pilot süresince firma kaydı ücretsizdir." },
  status: { pilot: "Pilot geliştirmede", building: "Geliştiriliyor", roadmap: "Yol haritasında" } as Record<PlatformStatus, string>,
  platformsTitle: "Platformlar", platformsLead: "Tek hesap, tek marka. Modüller birbirine bağlı çalışır; her biri gerçek saha ihtiyacından doğar.",
  platforms: [
    { key: "rent", title: "YZ destekli iş makinesi kiralama", text: "İhtiyacınızı kendi cümlenizle yazın; talep yapılandırılır, uygun firmalara gider.", status: "pilot", href: "/kiralama" },
    { key: "operator", title: "Operatör ve iş makinesi bulma", text: "Müsaitlik takvimi, teknik özellik ve konuma göre filtrelenen makine kataloğu.", status: "pilot", href: "/makineler" },
    { key: "quotes", title: "Otomatik teklif toplama ve karşılaştırma", text: "Fiyat, başlangıç, vade ve kapsam yan yana; olağan dışı fiyatlar işaretlenir.", status: "pilot", href: "/kiralama" },
    { key: "progress", title: "Hakediş ve operasyon takibi", text: "İş emri, günlük puantaj ve müşteri onaylı hakediş tutanağı.", status: "building" },
    { key: "materials", title: "İnşaat malzemesi tedarik sistemi", text: "Kalem kalem teklif, teslim süresi ve tedarikçi karşılaştırması.", status: "roadmap" },
    { key: "procurement", title: "Satınalma yönetim yazılımı", text: "Kurumlar için talep, onay akışı, bütçe ve tedarikçi yönetimi.", status: "roadmap" },
    { key: "crew", title: "Usta ve taşeron bulma", text: "Belgeleri doğrulanmış usta ve taşeronlarla iş eşleştirme.", status: "roadmap" },
    { key: "voice", title: "WhatsApp ve sesli yapay zekâ", text: "Sahadan sesli mesajla talep; KVKK ve ticari ileti kurallarına uygun bildirim.", status: "roadmap" },
  ] as { key: string; title: string; text: string; status: PlatformStatus; href?: string }[],
  howTitle: "Nasıl çalışır",
  how: [
    { t: "Yazın veya söyleyin", d: "\"Yarın Altınkum'da 3 gün operatörlü mini ekskavatör lazım.\" Yapay zekâ talebi forma dönüştürür, eksikleri sorar." },
    { t: "Teklifler gelsin", d: "Talep bölgedeki doğrulanmış firmalara gider. Firma adınız teklif kabulüne kadar gizli kalır." },
    { t: "Karşılaştırın, kabul edin", d: "Gerekçeli sıralama ile seçin. Rezervasyon, iş emri ve kayıt otomatik oluşur." },
  ],
  principlesTitle: "İlkelerimiz",
  principles: [
    { t: "Gerçek veri", d: "Fiyat, stok ve müsaitlik yalnız firmalardan gelir. Yapay zekâ rakam uydurmaz." },
    { t: "İnsan onayı", d: "İş güvenliği, kaldırma kapasitesi ve operatör yeterliliği kararlarını yapay zekâ vermez." },
    { t: "Güvenlik ve KVKK", d: "İki aşamalı doğrulama, şifreli gizli anahtarlar, maskelenmiş kişisel veri, denetim kaydı." },
    { t: "Bağımsız altyapı", d: "Sağlayıcıdan bağımsız yapay zekâ katmanı; yapay zekâ kapalıyken de temel sistem çalışır." },
  ],
  cta: { title: "Pilot programına katılın", text: "Didim'de iş makinesi, hafriyat veya inşaat firmasıysanız, pilot süresince ücretsiz kaydolabilirsiniz.", register: "Firma kaydı", mail: "E-posta gönderin" },
  footer: { rights: "Tüm hakları saklıdır.", independent: "OLYERAS AI bir aracılık platformudur; hizmeti tedarikçi firma sunar.", kvkk: "KVKK aydınlatma metni (taslak)", test: "Yayın öncesi sürüm" },
};
type Dict = typeof tr;

const en: Dict = {
  locale: "en", htmlLang: "en",
  slogan: "Coding the Future, Together.",
  meta: { title: "OLYERAS AI | AI-powered construction and procurement platform", description: "OLYERAS AI is a Turkish technology startup bringing equipment rental, operator matching, materials sourcing, quote comparison and progress tracking into one AI-assisted platform." },
  nav: { platforms: "Platforms", how: "How it works", principles: "Principles", contact: "Contact", app: "Pilot platform (TR)", login: "Sign in", register: "Register company", lang: "TR", langHref: "/", langLabel: "Türkçe" },
  hero: { eyebrow: "AI · Construction · Procurement", title: ["We accelerate", "work on site", "with AI."], lead: "We turn equipment, operator, materials and subcontractor needs into one request, compare quotes from verified companies, and keep the job and its progress on record.", primary: "Explore the pilot", secondary: "Contact us", note: "First pilot region: Didim, Türkiye. Company registration is free during the pilot." },
  status: { pilot: "Pilot in development", building: "In development", roadmap: "On the roadmap" },
  platformsTitle: "Platforms", platformsLead: "One account, one brand. Modules work together, each built around a real need on site.",
  platforms: [
    { key: "rent", title: "AI-assisted equipment rental", text: "Describe what you need in your own words; the request is structured and routed to suitable companies.", status: "pilot", href: "/kiralama" },
    { key: "operator", title: "Operator and machine finder", text: "A machine catalogue filtered by availability, specifications and location.", status: "pilot", href: "/makineler" },
    { key: "quotes", title: "Automated quote collection and comparison", text: "Price, start date, payment terms and scope side by side; unusual prices are flagged.", status: "pilot", href: "/kiralama" },
    { key: "progress", title: "Progress payments and operations", text: "Work orders, daily timesheets and customer-approved progress records.", status: "building" },
    { key: "materials", title: "Construction materials sourcing", text: "Line-by-line quotes, lead times and supplier comparison.", status: "roadmap" },
    { key: "procurement", title: "Procurement management software", text: "Requests, approval flows, budgets and supplier management for organisations.", status: "roadmap" },
    { key: "crew", title: "Tradespeople and subcontractors", text: "Matching jobs with verified tradespeople and subcontractors.", status: "roadmap" },
    { key: "voice", title: "WhatsApp and voice AI", text: "Requests by voice message from the field, with compliant notifications.", status: "roadmap" },
  ],
  howTitle: "How it works",
  how: [
    { t: "Type or say it", d: "\"I need an operated mini excavator in Altınkum for 3 days from tomorrow.\" AI turns it into a form and asks for anything missing." },
    { t: "Receive quotes", d: "The request goes to verified local companies. Your company name stays hidden until you accept a quote." },
    { t: "Compare and accept", d: "Choose with a ranked, explained comparison. Booking, work order and records are created automatically." },
  ],
  principlesTitle: "Our principles",
  principles: [
    { t: "Real data", d: "Prices, stock and availability come only from companies. AI never invents numbers." },
    { t: "Human approval", d: "AI does not make safety, lifting capacity or operator competence decisions." },
    { t: "Security and privacy", d: "Two-factor authentication, encrypted secrets, masked personal data and audit logs (KVKK-aware)." },
    { t: "Independent stack", d: "Provider-agnostic AI layer; the core system keeps working when AI is off." },
  ],
  cta: { title: "Join the pilot", text: "If you run an equipment, earthworks or construction company in Didim, you can register free of charge during the pilot.", register: "Register company", mail: "Send an email" },
  footer: { rights: "All rights reserved.", independent: "OLYERAS AI is an intermediary platform; services are provided by supplier companies.", kvkk: "Privacy notice (draft, Turkish)", test: "Pre-release version" },
};
export const DICT: Record<Locale, Dict> = { tr, en };
