# DECISIONS (kısa ADR kaydı)
| ID | Tarih | Karar | Gerekçe | Durum |
|---|---|---|---|---|
| D-001 | 2026-12-02 | Tek marka: **OLYERAS AI**; alt markalar yok | Kurucu emri; marka maliyeti ve odak | Kesin |
| D-002 | 2026-12-02 | OLYERAS AI bağımsız klasör (`olyeras-ai/`) ve bağımsız DB; gıda çalışması `olyeras/` askıda | Mevcut sisteme zarar vermeme | Kesin |
| D-003 | 2026-12-02 | Modüler monolit (Next.js + PG), mikroservis yok | Maliyet, tek geliştirici | Kesin |
| D-004 | 2026-12-02 | ORM yok, açık SQL (`pg`) | Para/kısıt mantığı DB'de görünür; az bağımlılık | Kesin |
| D-005 | 2026-12-02 | TypeScript 5.9 (7.0 değil) | Next 16 ile 7.0 uyumu doğrulanmadı | Gözden geçir: Q1 2027 |
| D-006 | 2026-12-02 | Platform müşteri parası tutmaz; yalnız komisyon faturası | 6493 lisans riski | Kesin (avukat görüşüne kadar) |
| D-007 | - | Marka/şirket sahipliği: gerçek kişi mi, şirket mi? | Vergi, lisans, hibe uygunluğu | **Kurucu + mali müşavir kararı bekliyor** |
| D-008 | 2026-12-02 | Pilot komisyon %5, tedarikçi öder; müşteri ücretsiz | Talep tarafı darboğaz | Pilot sonunda gözden geçir |
| D-009 | - | İlk 20 tedarikçiye ilk 3 işte %3 tanıtım oranı | Erken benimseme | Öneri, onay bekliyor |
| D-010 | 2026-12-02 | YZ MVP'de kural tabanlı; harici LLM onayla | Maliyet sıfır, KVKK aktarımı yok, deterministik test | Kesin (Faz 2'de yeniden) |
| D-011 | 2026-12-02 | Marka başvurusu önerisi: kelime markası 9+35+42; 37/39 yok | Platform 37/39 hizmetini kendisi sunmuyor | Öneri, onay bekliyor |
| D-016 | 2026-12-02 | Alan adları olyerasai.com (ana) + olyerasai.com.tr (301), Natro; kimlik v2: lacivert/siyah/beyaz/elektrik mavisi; slogan "Geleceği Birlikte Kodluyoruz." | Kurucu talimatı | Kesin |
| D-017 | 2026-12-02 | Kurumsal site `/` (TR) ve `/en`; uygulama ana sayfası `/kiralama`; TR ve EN için ayrı kök yerleşim (doğru `html lang`) | SEO + erişilebilirlik | Kesin |
| D-018 | 2026-12-02 | Yayın: tek VPS + Docker Compose (uygulama + PG + Caddy otomatik HTTPS) | Düşük maliyet, veri yeri kontrolü, fotoğraf diski kalıcı | Öneri, sunucu onayı bekliyor |
| D-019 | 2026-12-02 | Kimlik genişletildi: OLYERAS AI = YZ, yazılım, araştırma ve inovasyon girişimi; inşaat/satınalma platformu "ilk proje". Ana mesaj "Yapay zekâ ile geleceği geliştiriyoruz."; slogan "Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat." (önceki slogan emekli); misyon/vizyon CLAUDE.md §0.1 | Kurucu talimatı | Kesin |
| D-020 | 2026-12-02 | Modüler proje kaydı (`src/content/projects.ts`); sektörler gerçek proje başlayana kadar "Keşif aşamasında"; içerik dürüstlük kuralları testle denetlenir | Ölçeklenebilirlik + dürüstlük | Kesin |
| D-014 | 2026-12-02 | Fotoğraflar yerel diskte (`UPLOAD_DIR`), SHA-256 adla; canlıda kalıcı disk, büyüyünce nesne deposu | Ücretsiz, bağımlılık yok | Kesin (pilot) |
| D-015 | 2026-12-02 | 2FA ve deneme sınırı harici servis/kütüphane olmadan (node:crypto + PostgreSQL) | Maliyet sıfır, denetlenebilir; RFC vektörleriyle testli | Kesin |
| D-013 | 2026-12-02 | Sahibinden tarzı karma model: herkese açık katalog + teklif iste; iletişim bilgisi kabulde açılır; ilan ücreti/doping pilotta yok | Komisyon modelini korur (R-01), arz tarafını görünür kılar | Kesin |
| D-012 | 2026-12-02 | Kök `tests/test_repo.py` metin taramasından `node_modules` ve `.next` hariç tutuldu | Üçüncü taraf dosyalar depo stil kuralının konusu değil | Kesin |
