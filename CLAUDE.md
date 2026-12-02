# CLAUDE.md: Proje Anayasası (v1.2, 2026-12-02)

## 0. Her oturumun başında
1. Bu dosyayı ve `olyeras-ai/PROGRESS.md` (özet ilerleme) ile `olyeras-ai/docs/STATUS.md` (ayrıntı) dosyalarını oku.
2. Diğer belgeleri yalnız ilgili görev gerektirdiğinde aç. Aynı araştırmayı tekrarlama: önce `olyeras-ai/docs/SOURCES.md`.
3. Oturum sonunda PROGRESS.md'ye kısa kayıt, STATUS.md'ye ayrıntı: tamamlanan, sorunlar, değişiklikler, sonraki adım.

## 0.1 Kimlik, misyon ve vizyon (kalıcı; değiştirmek için kurucu onayı gerekir)
**OLYERAS AI**, Türkiye merkezli, küresel hedefleri olan bir **yapay zekâ, yazılım, araştırma ve inovasyon girişimidir**. Yalnız bir inşaat/satınalma platformu değildir; inşaat ve satınalma platformu **ilk projesidir**.
- **Ana mesaj:** Yapay zekâ ile geleceği geliştiriyoruz.
- **Açıklama:** Gerçek sorunlara akıllı çözümler üretiyor, işleri kolaylaştırıyor ve insanlığa değer katacak teknolojiler geliştiriyoruz.
- **Kurumsal slogan:** Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat. (EN: Solve. Simplify. Develop. Make a Difference.)
- **Misyon:** Gerçek sorunlara yapay zekâ ile akıllı, güvenilir ve erişilebilir çözümler üreterek işleri kolaylaştırmak ve insanlığa değer katmak.
- **Vizyon:** Türkiye'den doğan, dünya ölçeğinde güvenilen; farklı sektörlerde insan odaklı yapay zekâ çözümleri geliştiren bir teknoloji ve inovasyon şirketi olmak.
- **Değerler:** Çözüm Üret (gerçek sorun tanımlanmadan teknoloji geliştirilmez) · Kolaylaştır (karmaşığı sadeleştir) · Geliştir (ölç, öğren, iyileştir) · Fark Yarat (somut değer).
- **Dürüstlük kuralı:** Geliştirilmemiş teknoloji veya proje tamamlanmış gibi gösterilmez. Durum etiketleri: Pilot geliştirmede / Geliştiriliyor / Yol haritasında / Keşif aşamasında. Sahte müşteri, referans, logo, istatistik yok (testlerle denetlenir: `tests/site.test.ts`).
- **Modüler büyüme:** Yeni sektör projeleri (tarım, otelcilik, sanayi, lojistik, enerji ve diğerleri) `src/content/projects.ts` kaydına eklenir; ortak hesap, güvenlik ve YZ altyapısını paylaşır. Bir sektör, gerçek bir proje başlayana kadar "Keşif aşamasında" olarak gösterilir.
- **Site menüsü:** Ana Sayfa · Teknolojilerimiz · Projelerimiz · Ar-Ge ve İnovasyon · Hakkımızda · İletişim · Platforma Giriş (TR/EN).

## 1. Kesin marka kararı
- Teknoloji girişiminin **tek marka adı: OLYERAS AI**.
- OLY AI, OLY MAKİNE, OLYERAS TECH, OLYERAS AI RENT, OLYERAS AI BUILD ve benzeri ayrı markalar **kullanılmaz**. Modüller marka değil, özellik adıdır (ör. "OLYERAS AI içinde Hafriyat İhalesi").
- OLYERAS AI çok sektörlü bir YZ ve inovasyon girişimidir (§0.1). İlk proje: iş makinesi kiralama, hafriyat, nakliye, inşaat satınalma. İlk pilot: **Didim**.
- **Alan adları:** `olyerasai.com` (ana), `olyerasai.com.tr` (ana adrese 301). Sağlayıcı: Natro. (Önceki `ai.olyeras.com.tr` önerisi iptal; D-016.)
- **Slogan:** "Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat." (§0.1). Önceki "Geleceği Birlikte Kodluyoruz." sitede kullanılmıyor (D-019).
- **Geçici iletişim:** info@olyeras.com
- **Kimlik:** koyu lacivert `#0a1730`, siyah `#05070d`, beyaz, elektrik mavisi `#1d5bff` (düğme, beyaz metin) / `#4d8dff` (koyu zeminde vurgu). Gıda logosu kullanılmaz. Ayrıntı: BRAND_RESEARCH §4.
- **Site:** Türkçe öncelikli + İngilizce (`/en`). Uygulama ekranları şimdilik Türkçe.
- **Sahte müşteri, referans, logo veya başarı istatistiği YAYINLANMAZ.** Platform durumları dürüst etiketlenir (Pilot geliştirmede / Geliştiriliyor / Yol haritasında).

## 2. Mevcut marka ve gıda işi (korunur)
- Mevcut marka: **OLYERAS**, sahibi Mehmet Eraslan, tescil no 2022/045952, başvuru 31.03.2022, tescil 15.08.2022, koruma bitişi 31.03.2032 (belgeye göre), sınıflar 29 ve 35. Alan adı: olyeras.com.tr. (Kullanıcı beyanı; TÜRKPATENT'te güncel durumu henüz doğrulanamadı.)
- OLYERAS AI ayrı alan adlarında yayınlanır (bkz. §1); olyeras.com(.tr) DNS kayıtlarına dokunulmaz.
- Zeytinyağı/gıda çalışması `olyeras/` klasöründedir; OLYERAS AI ondan **bağımsızdır**. Mevcut Olyeras e-ticaret sisteminin dosyalarına, DNS'ine, müşteri kayıtlarına, veritabanına izinsiz dokunulmaz.

## 3. Çalışma kuralları
1. Doğrulanmış bilgi ile varsayımı ayır: **[D]** doğrulandı (kaynak + tarih), **[V]** varsayım, **[?]** doğrulanacak.
2. Bilgi, rakam, müşteri sayısı uydurma. Kaynak yoksa "bulunamadı" yaz. Araştırma yapılamadıysa açıkça söyle.
3. Sayısal düşün (komisyon, hacim, marj, CAC, nakit). Girdi yoksa formül + senaryo, varsayım etiketiyle.
4. Zayıf fikre "Bunu yapmayalım" de, gerekçe ve alternatif sun.
5. Hukuki sonuçlar kesin güvence değildir; avukat/mali müşavir kontrol listesine dönüştür.
6. Düşük token: kısa, tekrarsız, kaynaklar dosyada.

## 4. Açık onay gerektiren işlemler (onaysız YAPILMAZ)
Para harcama · marka tescil başvurusu · sözleşme imzalama · gerçek müşterilere mesaj · canlı yayın · alan adı/DNS değişikliği · mevcut Olyeras sistemine müdahale · gerçek ödeme alma · hassas veri paylaşma · geri döndürülemez veri silme.
Bunların dışındaki proje klasörü içi araştırma, dokümantasyon, kodlama ve test bağımsız yürütülür. Güvenlik mekanizmaları ve izinler atlatılmaz.

## 5. İş modeli ilkeleri (başlangıç)
- Komisyonlu aracılık. Makine alma, kredi, ofis/depo, personel, yüksek reklam, gereksiz ücretli yazılım, talep oluşmadan altyapı harcaması YOK.
- Müşteri parası, hukuki/lisans durumu (6493 sayılı Kanun) doğrulanmadan platform hesabında **tutulmaz**.
- Kurucunun çevresi (≈40 inşaat, ≈100 hafriyat firması) potansiyeldir; kayıtlı müşteri sayılmaz.
- İşverenle çıkar çatışması doğurabilecek faaliyetten kaçınılır (bkz. LEGAL_CHECKLIST §İşveren).

## 6. Teknik ilkeler
- Proje: `olyeras-ai/` (bağımsız klasör, bağımsız veritabanı). Next.js + TypeScript + PostgreSQL + Tailwind, modüler monolit, PWA.
- Para: kuruş cinsinden BIGINT; kayan nokta yok. Çift rezervasyon DB kısıtıyla engellenir. Kritik durum değişiklikleri denetim kaydına yazılır.
- YZ: sağlayıcıdan bağımsız katman; fiyat/stok/müsaitlik **üretmez**; İSG, kaldırma kapasitesi, operatör yeterliliği kararlarında insan onayı zorunlu; YZ kapalıyken temel akış çalışır; YZ'ye giden kişisel veri maskelenir.
- Ortamlar: local / test / production ayrı. Gerçek müşteri verisi test ortamında kullanılmaz. Sırlar `.env.local` içinde, asla commit edilmez.
- Her değişiklikten sonra: `cd olyeras-ai && npm run test:all` (ve arayüz değiştiyse `bash scripts/e2e.sh`), kökte `pytest tests`.
- Yayın: `olyeras-ai/docs/DEPLOYMENT.md` (Docker + Caddy, Natro DNS). Bu ortamda Docker derlemesi için vekil ayarı gerekir (yalnız doğrulama amaçlı; üretim Dockerfile'ı değiştirilmez).
- Fotoğraflar yüklenirken konum/cihaz meta verisi (EXIF/XMP/IPTC) silinir.
- Depo kuralı: metin dosyalarında uzun tire (U+2014) kullanılmaz (kök testleri denetler).

## 7. Belge haritası (`olyeras-ai/docs/`)
PROJECT_BRIEF · DEPLOYMENT · BRAND_RESEARCH · TRADEMARK_APPLICATION · COMPETITORS · MARKET_RESEARCH · BUSINESS_MODEL · FINANCIAL_MODEL · LEGAL_CHECKLIST · ARCHITECTURE · DATABASE · SECURITY · AI_DESIGN · PILOT_PLAN · SALES_PLAYBOOK · GRANTS · RISK_REGISTER · ROADMAP · BACKLOG · DECISIONS · STATUS · COSTS · SOURCES

## 8. Depo notu
Kökteki `skills/`, `tests/`, `README.md` founder-skill araç setine aittir (kök README testlerle korunur). OLYERAS AI'ın README'si `olyeras-ai/README.md`, ilerleme özeti `olyeras-ai/PROGRESS.md`'dir.
