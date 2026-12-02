# DATABASE (şema: `db/migrations/001_init.sql`)

## İlkeler
- **Para:** tüm tutarlar `*_kurus BIGINT`. Kayan nokta yok. Oranlar baz puan (`*_bps`, 500 = %5). Hesap: `src/lib/domain/money.ts` (BigInt, ticari yuvarlama).
- **Çift rezervasyon:** `reservations` üzerinde `EXCLUDE USING gist (machine_id WITH =, period WITH &&) WHERE status IN ('onayli','aktif')`; `availability_blocks` için aynı kısıt. Uygulama da kabulden önce blokları kontrol eder; son söz DB'nindir (yarış durumuna dayanıklı). Entegrasyon testinde doğrulandı.
- **Tek kabul:** `one_accepted_offer` kısmi benzersiz indeks (bir talepte bir kabul).
- **Denetim:** `requests, offers, reservations, work_orders, commissions, disputes` durum değişiklikleri tetikleyiciyle `audit_log`'a, işlemi yapan kullanıcıyla (`app.user_id`) yazılır.
- **Firma izolasyonu:** her sorgu oturumdaki `company_id` ile kapsamlanır (`src/lib/db/repo.ts`). Faz 2: PostgreSQL RLS ile ikinci savunma hattı.

## Tablolar (istenen 25 yapı + destek)
| İstenen | Tablo | Not |
|---|---|---|
| Kullanıcılar | `users`, `sessions` | scrypt şifre; oturum token'ı yalnız SHA-256 özeti saklanır; KVKK onay zamanı zorunlu |
| Firmalar | `companies` | tür (müşteri/tedarikçi/her ikisi), firma bazlı komisyon oranı |
| Firma yetkilileri | `company_members` | rol: sahip/yetkili/operasyon/muhasebe |
| Makineler, kategoriler, teknik özellikler | `machines`, `machine_categories`, `machines.specs (jsonb)` | 15 kategori tohumlandı; tedarikçinin girdiği liste fiyatı (YZ üretmez) |
| Operatörler | `operators` | belge doğrulama zamanı ve bitişi (insan) |
| Konumlar | `locations` | il/ilçe/mahalle/koordinat |
| Müsaitlik takvimleri | `availability_blocks` + `reservations` | bakım/dış iş blokları |
| Kiralama, hafriyat (ve nakliye) talepleri | `requests` | `type`; hafriyat için `volume_m3`, `dump_site_text`; ham metin + YZ işareti |
| Teklifler | `offers` | KDV hariç fiyat, yakıt/nakliye dahil mi, vade, hazırlık süresi |
| Rezervasyonlar | `reservations` | çakışma kısıtı |
| İş emirleri | `work_orders` | İSG kontrolü yapan kullanıcı + zaman (insan onayı) |
| Sözleşmeler | `contracts` | şablon + sürüm + iki tarafın kabul zamanı |
| Çalışma tutanakları | `work_logs` | gün başına saat/sefer/m³, müşteri onayı |
| Hakedişler | `progress_payments` | dönem, tutar, durum |
| Komisyonlar | `commissions` | taban, oran, tutar, KDV, ödeyen, vade |
| Ödemeler | `payments` | yalnız komisyon tahsilatı + taraflar arası ödeme **beyanı** (platform para tutmaz) |
| Faturalar | `invoices` | entegratör numarası |
| Değerlendirmeler | `reviews` | talep başına firma başına bir; kendine puan yok |
| Bildirimler | `notifications` | kanal; ticari ileti işareti (İYS kontrolü için) |
| Belgeler | `documents` | dosya nesne deposunda; DB'de anahtar + SHA-256 + doğrulayan |
| Uyuşmazlıklar | `disputes` | neden kodları (gecikme, arıza, eksik iş, ödeme, hasar, iş kazası) |
| Denetim kayıtları | `audit_log` | |
| YZ işlem kayıtları | `ai_events` | **maskelenmiş** girdi, çıktı, sağlayıcı, süre, hata |

## 002_catalog
`machines`: `title`, `description`, `district`, `neighborhood`, `public_listing`, `updated_at`; `companies.about`; `requests`: `target_machine_id`, `target_company_id`, `broadcast` (+ kısıt: broadcast kapalıysa hedef firma zorunlu). Katalog sorguları `src/lib/db/catalog.ts`; herkese açık sorgular iletişim/vergi alanı seçmez (testli).

## 003_engagement_security
`machine_photos`, `favorites`, `saved_searches` (yol yalnız `/makineler...`), `message_threads` (talep+tedarikçi tekil), `messages` (`masked` işareti), `users.totp_enabled_at`, `sessions.mfa_pending`, `totp_used` (tekrar oynatma engeli), `rate_limits`.

## Göç
`npm run db:migrate` → `schema_migrations` tablosuyla sıralı uygulama. Geri alma yerine ileri yönlü düzeltme göçü (yeni dosya).
