# SECURITY

| Kontrol | Durum | Uygulama |
|---|---|---|
| Şifre saklama | ✅ MVP | scrypt (N=16384), tuz, sabit zamanlı karşılaştırma; min 10 karakter |
| Oturum | ✅ MVP | 32 bayt rastgele token; DB'de yalnız SHA-256; `httpOnly`, `SameSite=Lax`, prod'da `Secure`; 14 gün |
| CSRF | ✅ MVP | Next.js sunucu eylemleri Origin denetimi + SameSite çerez |
| Rol tabanlı yetki | ✅ MVP (temel) | müşteri/tedarikçi/yönetici ayrımı; firma içi roller şemada (Faz 2 uygulama) |
| Firma veri izolasyonu | ✅ MVP | Rakip teklif fiyatları gizli; müşteri adı kabule kadar gizli; başka firmanın makinesiyle teklif engelli (entegrasyon testli) |
| İki aşamalı doğrulama | ⏳ Faz 2 | TOTP (`users.totp_secret`), yöneticiler için zorunlu |
| Girdi doğrulama | ✅ MVP | zod şemaları; DB CHECK kısıtları |
| Güvenlik başlıkları | ✅ MVP | nosniff, DENY frame, referrer policy, permissions policy; `x-powered-by` kapalı. CSP: Faz 2 |
| Sırlar | ✅ | `.env.local` (gitignore); `.env.example` yalnız yer tutucu; kodda anahtar yok |
| Şifreleme | ⏳ Prod | Aktarımda TLS; DB disk şifreleme + yedek şifreleme sağlayıcıda; `totp_secret` uygulama düzeyinde şifreli |
| Yedekleme | ⏳ Prod | Günlük otomatik yedek, 30 gün saklama, ayda bir geri yükleme testi |
| Denetim kaydı | ✅ MVP | Kritik durum değişiklikleri tetikleyiciyle, aktörle |
| Rate limit / bot | ⏳ Prod öncesi | Giriş ve talep formu için IP+hesap bazlı sınır; captcha gerekirse |
| Test verisi | ✅ | Testler geçici DB'de sahte veriyle; gerçek müşteri verisi test ortamına alınmaz |
| YZ veri minimizasyonu | ✅ MVP | Telefon, e-posta, TCKN, IBAN maskelenir; loglara yalnız maskeli metin; harici YZ'ye yalnız maskeli metin |
| Bağımlılıklar | ⏳ | `npm audit` haftalık; kilit dosyası commit'li |
| Dosya yükleme | ⏳ Faz 2 | Tür/boyut sınırı, SHA-256, nesne deposunda özel erişim, imzalı URL |

**Yayın öncesi zorunlu kontrol listesi:** 2FA (yönetici) · rate limit · CSP · yedek + geri yükleme testi · KVKK metinleri (avukat) · `APP_ENV=production` · `npm audit` temiz · sızma testi (temel OWASP kontrolleri).
