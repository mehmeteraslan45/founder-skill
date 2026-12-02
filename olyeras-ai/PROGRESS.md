# PROGRESS: OLYERAS AI

> Kısa ilerleme kaydı. Ayrıntı ve test çıktıları: `docs/STATUS.md`. Kararlar: `docs/DECISIONS.md`.
> Proje, mevcut OLYERAS zeytinyağı sitesinden ve altyapısından tamamen bağımsızdır.

| Tarih | İş | Durum |
|---|---|---|
| 2026-12-02 | Araştırma belgeleri (marka, rakip, hukuk, finans, pilot, destekler) | ✅ |
| 2026-12-02 | MVP: üyelik, makine, talep, YZ talep analizi, teklif karşılaştırma, komisyon, yönetici paneli | ✅ |
| 2026-12-02 | Aşama A: herkese açık katalog, makine/firma sayfaları, makineye özel talep | ✅ |
| 2026-12-02 | Aşama B: fotoğraf, favori, kayıtlı arama, maskeli mesajlaşma; 2FA, deneme sınırı, CSP | ✅ |
| 2026-12-02 | Kurumsal site TR/EN (`/`, `/en`), kimlik v2 (lacivert/siyah/elektrik mavisi), slogan, SEO (hreflang, sitemap, robots) | ✅ |
| 2026-12-02 | Fotoğraf meta verisi (GPS) temizliği | ✅ |
| 2026-12-02 | Yayın paketi: Docker imajı (derlendi + üretim kipinde duman testi), Compose + Caddy, yedekleme, Natro DNS rehberi | ✅ |
| 2026-12-02 | Kimlik genişletme: YZ/yazılım/Ar-Ge girişimi; yeni ana mesaj ve slogan; 7 maddelik menü; Teknolojilerimiz, Projelerimiz, İnşaat projesi sayfası, Ar-Ge, Hakkımızda (misyon/vizyon), İletişim (TR/EN); modüler proje kaydı; içerik dürüstlük testleri | ✅ |
| - | Canlı yayın (VPS + DNS) | ⏳ kurucunun sunucu açması ve DNS girmesi gerekiyor |

## Test durumu (son çalıştırma)
- Birim + entegrasyon: **49/49 geçti** (`npm run test:all`)
- Tarayıcı uçtan uca: **geçti** (`bash scripts/e2e.sh`)
- Üretim imajı: derlendi, `APP_ENV=production` ile çalıştı; göçler otomatik; tüm ana sayfalar 200
- Depo kök testleri: 29/29

## Sıradaki
1. Kurucu: VPS aç, Natro'ya DNS kayıtlarını gir (`docs/DEPLOYMENT.md` §3), bana sunucu bilgisini ilet veya adımları uygula.
2. Avukat: KVKK aydınlatma metni + kullanıcı/hizmet sağlayıcı sözleşmesi (yayında "taslak" etiketi var).
3. Ürün (onaysız): iş emri + puantaj + hakediş ekranları, değerlendirme formu, ilan şikâyet süreci, uygulama ekranlarının İngilizcesi.
