# OLYERAS — Teknik Mimari ve Veritabanı (Aşama 1)

## 1. MVP'nin çözdüğü iş problemleri
1. **Lot/QR izlenebilirlik sayfası:** şişedeki QR → hasat, parsel, çeşit, sıkım sıcaklığı/süresi, analiz ve duyusal sonuç. (Şefe "kanıt" sunar; AB etiket iddialarını belgeler.)
2. **Şef numune talep akışı:** form → onay → kargo → geri bildirim → sipariş.
3. **İç panel:** parti verisi girişi, CRM, fiyat listeleri (EXW/distr./HoReCa/perakende).
4. **Katalog + B2B fiyat talebi** (ödeme MVP'de yok; teklif/proforma ile — ödeme onay gerektirir).

## 2. Mimari (düşük maliyet, güvenli, ölçeklenebilir)
```
[Şişe QR] ──► Statik site (lot sayfaları, katalog, TR/EN/DE)  ── CDN
                     │ form POST
                     ▼
              Sunucusuz API (doğrulama, rate-limit, captcha) ──► PostgreSQL (yönetilen)
                     ▲                                         (şema: db/schema.sql)
   İç panel (auth + rol: admin/kalite/satış) ─────────────────┘
```
- **Önerilen yığın [V]:** Next.js (statik dışa aktarım + API route) veya Astro + küçük API; PostgreSQL 16.
- **Barındırma adayı [?, fiyatlar teyit edilecek]:** Cloudflare Pages/Workers veya Vercel ücretsiz katman; veritabanı için Supabase/Neon ücretsiz katman. Kilitlenmeyi önlemek için **standart PostgreSQL** (sağlayıcıya özgü özellik kullanılmaz) → istenirse VPS'e taşınır.
- **Neden bu:** QR sayfaları statik üretilebilir (lot yayımlanınca yeniden derlenir) → trafik ne olursa olsun neredeyse sıfır sunucu maliyeti.

## 3. Güvenlik ve KVKK/GDPR
- QR token tahmin edilemez (72-bit rastgele, `bottling_lot.qr_token`); lot sayfası `public=true` ve analiz girilmeden yayımlanmaz.
- Kişisel veri yalnız `contact` tablosunda; `lawful_basis`, `consent_at`, `erase_after` zorunlu/denetlenir. Pazarlama e-postası yalnız `marketing_opt_in`.
- AB'deki şeflere ulaşım: GDPR m.6(1)(f) meşru menfaat değerlendirmesi + her mesajda çıkış (opt-out) [?, hukuki teyit].
- İç panelde zorunlu 2FA, rol bazlı erişim, `audit_log`. Sırlar ortam değişkeninde; `.env` gitignore'da.
- Veritabanı günlük yedek + yılda bir geri yükleme testi.
- Formlarda rate-limit + captcha (spam numune talebi maliyeti önler).

## 4. Maliyet tahmini (ilk 6 ay) [V — onay öncesi sağlayıcı sayfasından teyit]
| Kalem | Tahmin |
|---|---|
| Hosting + CDN (ücretsiz katman) | 0 $ |
| Veritabanı (ücretsiz katman, <500 MB) | 0 $ |
| Alan adı (.com + .com.tr) | yıllık ücret — **onay gerekli** |
| İşlem e-postası (düşük hacim ücretsiz katman) | 0 $ |
| **Toplam** | **~0–15 $/ay + alan adı** |

## 5. Veritabanı tasarımı (özet) — tam DDL: `olyeras/db/schema.sql`
| Alan | Tablolar |
|---|---|
| Tarla | `olive_variety`, `parcel`, `parcel_variety`, `field_operation` (ilaçlama/PHI kaydı) |
| Hasat → Sıkım | `harvest_lot`, `mill`, `processing_run` (malaksasyon °C/dk, inert gaz), `processing_input` (harman M:N) |
| Depolama → Dolum | `storage_tank`, `tank_fill`, `product`, `bottling_lot` (lot no, TETT, QR) |
| Kalite | `lab`, `lab_analysis` (asitlik, peroksit, K232, K268, ΔK, polifenol, pestisit), `sensory_panel` (medyan meyvemsi/acı/yakıcı/kusur) |
| B2B/CRM | `account`, `contact` (KVKK alanları), `sample_request`, `sample_item`, `tasting_feedback` (kullanım, eşleşme, hedef fiyat, alıntı izni) |
| Ticari | `price_list` (4 kademe, çoklu para birimi, MOQ), `sales_order` (Incoterm), `order_line` (sevk edilen lot) |
| Denetim | `audit_log` |
| Görünümler | `v_lot_trace` (şişe→parsel geriye izleme, hasat→sıkım saati), `v_recall` (hasat→müşteri ileriye izleme) |

**Bilinen sınırlama:** `v_lot_trace`, bir tanka dolum tarihinden önce giren tüm sıkımları listeler (tank harmanı). Hassas tank-boşaltma muhasebesi (FIFO hacim) Aşama 3'te eklenecek.

## 6. Yerel geliştirme
- `olyeras/scripts/test_db.sh` — geçici PostgreSQL açar, şema + test verisi + doğrulamaları çalıştırır, siler (internet/Docker gerekmez). **Durum: geçti (2026-12-02).**
- `olyeras/docker-compose.yml` — kalıcı yerel DB (opsiyonel).
