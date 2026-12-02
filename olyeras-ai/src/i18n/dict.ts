// Kurumsal site metinleri (TR/EN). Uygulama ekranları şimdilik Türkçe (BACKLOG I-01).
// Kural: sahte müşteri, referans veya başarı istatistiği YOK. Geliştirilmemiş teknoloji tamamlanmış gösterilmez.
export type Locale = "tr" | "en";
export type PageKey = "home" | "tech" | "projects" | "research" | "about" | "contact";
export type StatusKey = "pilot" | "building" | "roadmap" | "exploring";

export const CONTACT_EMAIL = "info@olyeras.com";
export const SITE_URL = "https://olyerasai.com";

export const ROUTES: Record<Locale, Record<PageKey, string>> = {
  tr: { home: "/", tech: "/teknolojiler", projects: "/projeler", research: "/ar-ge", about: "/hakkimizda", contact: "/iletisim" },
  en: { home: "/en", tech: "/en/technologies", projects: "/en/projects", research: "/en/research", about: "/en/about", contact: "/en/contact" },
};
export const projectPath = (locale: Locale, slug: string) => `${ROUTES[locale].projects}/${slug}`;

const tr = {
  locale: "tr" as Locale, htmlLang: "tr",
  slogan: "Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat.",
  meta: { title: "OLYERAS AI | Yapay zekâ ile geleceği geliştiriyoruz", description: "OLYERAS AI; Türkiye merkezli, küresel hedefleri olan bir yapay zekâ, yazılım, araştırma ve inovasyon girişimidir. Gerçek sorunlara akıllı çözümler geliştiriyoruz." },
  nav: { home: "Ana Sayfa", tech: "Teknolojilerimiz", projects: "Projelerimiz", research: "Ar-Ge ve İnovasyon", about: "Hakkımızda", contact: "İletişim", login: "Platforma Giriş", menu: "Menü", lang: "EN", langLabel: "English" },
  status: { pilot: "Pilot geliştirmede", building: "Geliştiriliyor", roadmap: "Yol haritasında", exploring: "Keşif aşamasında" } as Record<StatusKey, string>,
  hero: { eyebrow: "Yapay zekâ · Yazılım · Araştırma · İnovasyon", title: ["Yapay zekâ ile", "geleceği", "geliştiriyoruz."], lead: "Gerçek sorunlara akıllı çözümler üretiyor, işleri kolaylaştırıyor ve insanlığa değer katacak teknolojiler geliştiriyoruz.", primary: "Projelerimizi inceleyin", secondary: "Bize ulaşın", note: "Türkiye merkezli, küresel hedefli erken aşama teknoloji girişimi." },
  values: [
    { t: "Çözüm Üret", d: "Gerçek bir sorunu tanımlamadan teknoloji geliştirmeyiz." },
    { t: "Kolaylaştır", d: "Karmaşık süreçleri sade ve erişilebilir araçlara dönüştürürüz." },
    { t: "Geliştir", d: "Ölçer, öğrenir ve sürekli iyileştiririz." },
    { t: "Fark Yarat", d: "İnsanlara, işletmelere ve topluma somut değer katarız." },
  ],
  home: {
    techTitle: "Teknolojilerimiz", techLead: "Yapay zekâyı sorunun kendisinden başlayarak, ölçülebilir ve güvenli biçimde uyguluyoruz.", techMore: "Tüm teknolojiler",
    projectsTitle: "Projelerimiz", projectsLead: "Her proje, bir sektördeki gerçek bir ihtiyaçtan doğar. İlk projemiz inşaat ve satınalma alanında.", projectsMore: "Tüm projeler",
    firstProject: "İlk projemiz", sectorsTitle: "Gelecekte odaklanabileceğimiz sektörler", sectorsNote: "Bu alanlar bugün keşif aşamasındadır; henüz geliştirilmiş bir ürün yoktur.",
    valuesTitle: "Değerlerimiz",
  },
  techPage: {
    title: "Teknolojilerimiz", lead: "Geliştirdiğimiz ve kullandığımız teknolojiler, gerçek durumlarıyla birlikte. Tamamlanmamış hiçbir şeyi tamamlanmış gibi göstermiyoruz.",
    items: [
      { key: "nlu", title: "Doğal dil ile talep anlama", text: "Serbest metinle yazılan ihtiyacı yapılandırılmış forma dönüştürür, eksik bilgiyi sorar. Bugün Türkçe kural tabanlı çalışan bir sürüm pilotta; dil modeli entegrasyonu için sağlayıcıdan bağımsız arayüz hazır.", status: "pilot" as StatusKey },
      { key: "decision", title: "Açıklanabilir karar desteği", text: "Teklifleri fiyat, başlangıç, vade ve firma puanıyla gerekçeli sıralar; olağan dışı fiyatları istatistiksel olarak işaretler. Son karar her zaman insandadır.", status: "pilot" as StatusKey },
      { key: "secure", title: "Güvenli platform altyapısı", text: "İki aşamalı doğrulama, şifreli gizli anahtarlar, kişisel veri maskeleme, fotoğraflarda konum verisi temizliği ve denetim kaydı.", status: "pilot" as StatusKey },
      { key: "agnostic", title: "Sağlayıcıdan bağımsız yapay zekâ katmanı", text: "Farklı yapay zekâ sağlayıcılarının değiştirilebilir biçimde kullanılması; yapay zekâ devre dışıyken temel sistemin çalışmaya devam etmesi.", status: "building" as StatusKey },
      { key: "voice", title: "Konuşma tanıma ve sesli asistan", text: "Sahadan sesli mesajla talep oluşturma ve WhatsApp entegrasyonu.", status: "roadmap" as StatusKey },
      { key: "vision", title: "Belge ve görüntü işleme", text: "Belge doğrulama ve saha fotoğraflarından bilgi çıkarımı üzerine ön araştırma.", status: "exploring" as StatusKey },
    ],
  },
  projectsPage: { title: "Projelerimiz", lead: "OLYERAS AI modüler bir yapıda büyür: her yeni sektör bir proje olarak eklenir; ortak hesap, güvenlik ve yapay zekâ altyapısını paylaşır.", open: "Projeyi incele", app: "Platforma git", modulesTitle: "Modüller", problemTitle: "Çözdüğümüz sorun", approachTitle: "Yaklaşımımız", back: "Tüm projeler" },
  researchPage: {
    title: "Ar-Ge ve İnovasyon", lead: "Araştırmayı ürüne dönüştürmeyi hedefliyoruz. Ar-Ge çalışmalarımız erken aşamadadır; burada yalnız gerçekten üzerinde çalıştığımız alanları paylaşıyoruz.",
    approachTitle: "Yaklaşımımız",
    approach: [
      { t: "Önce sorun", d: "Her çalışma, sahadan gelen tanımlı bir sorunla başlar." },
      { t: "Ölçülebilir deney", d: "Başarıyı baştan tanımlar, gerçek veriyle ölçeriz; sonucu ne olursa olsun kayda geçiririz." },
      { t: "Tasarımdan gizlilik", d: "Kişisel veriyi en aza indirir, maskeler ve yerinde tutarız (KVKK)." },
      { t: "İnsan denetimi", d: "Güvenlik ve sorumluluk gerektiren kararları yapay zekâya bırakmayız." },
    ],
    areasTitle: "Çalışma alanları",
    areas: [
      { t: "Sahaya özgü Türkçe dil anlama", d: "İnşaat ve satınalma diline özgü talep yapılandırma.", status: "building" as StatusKey },
      { t: "Açıklanabilir karar destek", d: "Kullanıcının nedenini anlayabildiği sıralama ve uyarılar.", status: "building" as StatusKey },
      { t: "Gizlilik koruyan veri işleme", d: "Yapay zekâya giden veriyi sınırlama ve maskeleme yöntemleri.", status: "building" as StatusKey },
      { t: "Sektörler arası ortak altyapı", d: "Yeni sektör projelerinin aynı güvenli çekirdeği paylaşması.", status: "exploring" as StatusKey },
    ],
    collabTitle: "İşbirliği", collab: "Üniversiteler, araştırma kurumları ve sektör paydaşlarıyla işbirliğine açığız. Ortak çalışma önerileriniz için bize yazın.",
  },
  aboutPage: {
    title: "Hakkımızda", lead: "OLYERAS AI, Türkiye merkezli, küresel hedefleri olan bir yapay zekâ, yazılım, araştırma ve inovasyon girişimidir.",
    who: "Gerçek sorunlara akıllı çözümler üretmek için kurulduk. İlk projemizi, ekibimizin tecrübe sahibi olduğu inşaat ve satınalma alanında geliştiriyoruz; ilk pilot bölgemiz Didim. Aynı güvenli ve modüler altyapı üzerinde, ileride farklı sektörlerde yeni projeler geliştirmeyi hedefliyoruz.",
    missionTitle: "Misyonumuz", mission: "Gerçek sorunlara yapay zekâ ile akıllı, güvenilir ve erişilebilir çözümler üreterek işleri kolaylaştırmak ve insanlığa değer katmak.",
    visionTitle: "Vizyonumuz", vision: "Türkiye'den doğan, dünya ölçeğinde güvenilen; farklı sektörlerde insan odaklı yapay zekâ çözümleri geliştiren bir teknoloji ve inovasyon şirketi olmak.",
    valuesTitle: "Değerlerimiz", stageTitle: "Bugün neredeyiz?", stage: "Erken aşamadayız. İlk projemiz pilot geliştirme sürecinde; diğer alanlar yol haritasında veya keşif aşamasında. Müşteri sayısı ya da başarı istatistiği paylaşmıyoruz; paylaşacak doğrulanmış verimiz olduğunda paylaşacağız.",
  },
  contactPage: {
    title: "İletişim", lead: "Proje, pilot programı, işbirliği veya basın talepleriniz için bize e-posta ile ulaşın.",
    topics: [
      { t: "Pilot programı", d: "Didim'de iş makinesi, hafriyat veya inşaat firmasıysanız pilot süresince ücretsiz kaydolabilirsiniz." },
      { t: "Ar-Ge ve işbirliği", d: "Araştırma ve ortak proje önerileri." },
      { t: "Genel", d: "Diğer tüm sorularınız." },
    ],
    mail: "E-posta gönderin", register: "Firma kaydı", privacy: "İletişim verileriniz yalnız talebinizi yanıtlamak için kullanılır.",
  },
  cta: { title: "Birlikte geliştirelim", text: "Projelerimiz, pilot programımız veya işbirliği için bize yazın.", mail: "E-posta gönderin" },
  footer: { rights: "Tüm hakları saklıdır.", independent: "OLYERAS AI platformlarında hizmeti tedarikçi firmalar sunar; OLYERAS AI aracılık eder.", kvkk: "KVKK aydınlatma metni (taslak)", test: "Yayın öncesi sürüm" },
};
type Dict = typeof tr;

const en: Dict = {
  locale: "en", htmlLang: "en",
  slogan: "Solve. Simplify. Develop. Make a Difference.",
  meta: { title: "OLYERAS AI | Developing the future with artificial intelligence", description: "OLYERAS AI is a Türkiye-based artificial intelligence, software, research and innovation startup with global ambitions, building smart solutions to real problems." },
  nav: { home: "Home", tech: "Technologies", projects: "Projects", research: "R&D and Innovation", about: "About", contact: "Contact", login: "Platform Login", menu: "Menu", lang: "TR", langLabel: "Türkçe" },
  status: { pilot: "Pilot in development", building: "In development", roadmap: "On the roadmap", exploring: "Exploration stage" },
  hero: { eyebrow: "AI · Software · Research · Innovation", title: ["Developing", "the future", "with AI."], lead: "We build smart solutions to real problems, make work easier and develop technologies that add value to humanity.", primary: "Explore our projects", secondary: "Contact us", note: "An early-stage technology startup based in Türkiye, with global ambitions." },
  values: [
    { t: "Solve", d: "We never build technology without first defining a real problem." },
    { t: "Simplify", d: "We turn complex processes into clear, accessible tools." },
    { t: "Develop", d: "We measure, learn and keep improving." },
    { t: "Make a Difference", d: "We create tangible value for people, businesses and society." },
  ],
  home: {
    techTitle: "Our technologies", techLead: "We apply AI starting from the problem itself, in measurable and secure ways.", techMore: "All technologies",
    projectsTitle: "Our projects", projectsLead: "Every project starts from a real need in a sector. Our first project is in construction and procurement.", projectsMore: "All projects",
    firstProject: "Our first project", sectorsTitle: "Sectors we may focus on in the future", sectorsNote: "These areas are at the exploration stage today; no product has been developed yet.",
    valuesTitle: "Our values",
  },
  techPage: {
    title: "Our technologies", lead: "The technologies we build and use, with their real status. We never present anything unfinished as finished.",
    items: [
      { key: "nlu", title: "Natural-language request understanding", text: "Turns a free-text need into a structured form and asks for missing details. A rule-based Turkish version is in the pilot today; a provider-agnostic interface is ready for language-model integration.", status: "pilot" },
      { key: "decision", title: "Explainable decision support", text: "Ranks quotes by price, start date, payment terms and supplier rating with reasons, and flags unusual prices statistically. The final decision always stays with a person.", status: "pilot" },
      { key: "secure", title: "Secure platform foundation", text: "Two-factor authentication, encrypted secrets, personal-data masking, location metadata removal from photos and audit logs.", status: "pilot" },
      { key: "agnostic", title: "Provider-agnostic AI layer", text: "Interchangeable use of different AI providers; the core system keeps working when AI is disabled.", status: "building" },
      { key: "voice", title: "Speech recognition and voice assistant", text: "Creating requests by voice message from the field, and WhatsApp integration.", status: "roadmap" },
      { key: "vision", title: "Document and image processing", text: "Early research on document verification and extracting information from site photos.", status: "exploring" },
    ],
  },
  projectsPage: { title: "Our projects", lead: "OLYERAS AI grows modularly: each new sector is added as a project that shares common accounts, security and AI infrastructure.", open: "View project", app: "Go to platform (TR)", modulesTitle: "Modules", problemTitle: "The problem", approachTitle: "Our approach", back: "All projects" },
  researchPage: {
    title: "R&D and Innovation", lead: "We aim to turn research into products. Our R&D work is at an early stage; we only share areas we are actually working on.",
    approachTitle: "Our approach",
    approach: [
      { t: "Problem first", d: "Every piece of work starts from a defined problem in the field." },
      { t: "Measurable experiments", d: "We define success up front, measure with real data and record the result, whatever it is." },
      { t: "Privacy by design", d: "We minimise, mask and localise personal data (KVKK)." },
      { t: "Human oversight", d: "We do not leave safety- or liability-critical decisions to AI." },
    ],
    areasTitle: "Research areas",
    areas: [
      { t: "Domain-specific Turkish language understanding", d: "Structuring requests in construction and procurement language.", status: "building" },
      { t: "Explainable decision support", d: "Rankings and alerts users can understand.", status: "building" },
      { t: "Privacy-preserving data processing", d: "Methods to limit and mask data sent to AI.", status: "building" },
      { t: "Shared cross-sector foundation", d: "New sector projects sharing the same secure core.", status: "exploring" },
    ],
    collabTitle: "Collaboration", collab: "We are open to collaboration with universities, research institutions and industry stakeholders. Write to us with your proposals.",
  },
  aboutPage: {
    title: "About us", lead: "OLYERAS AI is a Türkiye-based artificial intelligence, software, research and innovation startup with global ambitions.",
    who: "We were founded to build smart solutions to real problems. We are developing our first project in construction and procurement, where our team has hands-on experience; our first pilot region is Didim. On the same secure, modular foundation we aim to develop new projects in other sectors.",
    missionTitle: "Our mission", mission: "To make work easier and add value to humanity by building smart, reliable and accessible AI solutions to real problems.",
    visionTitle: "Our vision", vision: "To become a technology and innovation company born in Türkiye and trusted worldwide, developing human-centred AI solutions across sectors.",
    valuesTitle: "Our values", stageTitle: "Where are we today?", stage: "We are at an early stage. Our first project is in pilot development; other areas are on the roadmap or at the exploration stage. We do not publish customer numbers or success statistics; we will when we have verified data to share.",
  },
  contactPage: {
    title: "Contact", lead: "Reach us by email about projects, the pilot programme, collaboration or press.",
    topics: [
      { t: "Pilot programme", d: "If you run an equipment, earthworks or construction company in Didim, you can register free of charge during the pilot." },
      { t: "R&D and collaboration", d: "Research and joint project proposals." },
      { t: "General", d: "Any other questions." },
    ],
    mail: "Send an email", register: "Register company (TR)", privacy: "Your contact details are only used to respond to your request.",
  },
  cta: { title: "Let's build together", text: "Write to us about our projects, the pilot programme or collaboration.", mail: "Send an email" },
  footer: { rights: "All rights reserved.", independent: "Services on OLYERAS AI platforms are provided by supplier companies; OLYERAS AI acts as an intermediary.", kvkk: "Privacy notice (draft, Turkish)", test: "Pre-release version" },
};
export const DICT: Record<Locale, Dict> = { tr, en };
