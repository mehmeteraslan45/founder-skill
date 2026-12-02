# SECURITY

| Kontrol | Durum | Uygulama |
|---|---|---|
| Şifre saklama | ✅ MVP | scrypt (N=16384), tuz, sabit zamanlı karşılaştırma; min 10 karakter |
| Oturum | ✅ MVP | 32 bayt rastgele token; DB'de yalnız SHA-256; `httpOnly`, `SameSite=Lax`, prod'da `Secure`; 14 gün |
| CSRF | ✅ MVP | Next.js sunucu eylemleri Origin denetimi + SameSite çerez |
| Rol tabanlı yetki | ✅ MVP (temel) | müşteri/tedarikçi/yönetici ayrımı; firma içi roller şemada (Faz 2 uygulama) |
| Firma veri izolasyonu | ✅ MVP | Rakip teklif fiyatları gizli; müşteri adı kabule kadar gizli; başka firmanın makinesiyle teklif engelli (entegrasyon testli) |
| İki aşamalı doğrulama | ✅ | RFC 6238 TOTP (harici kütüphane yok, RFC test vektörleriyle testli); secret AES-256-GCM ile şifreli; kod tekrar kullanılamaz; bekleyen oturum ≈5 dk ve kullanıcı sayılmaz; doğrulamada yeni oturum token'ı; yönetici paneli canlıda 2FA zorunlu |
| Girdi doğrulama | ✅ MVP | zod şemaları; DB CHECK kısıtları |
| Güvenlik başlıkları | ✅ | CSP (default-src self, frame-ancestors none, form-action self, object-src none) + nosniff, DENY frame, referrer/permissions policy. Bilinen sınır: Next.js satır içi betikleri için `script-src 'unsafe-inline'` (nonce ara katmanı Faz 2) |
| Sırlar | ✅ | `.env.local` (gitignore); `.env.example` yalnız yer tutucu; kodda anahtar yok |
| Şifreleme | ⏳ Prod | Aktarımda TLS; DB disk şifreleme + yedek şifreleme sağlayıcıda; `totp_secret` uygulama düzeyinde şifreli |
| Yedekleme | ⏳ Prod | Günlük otomatik yedek, 30 gün saklama, ayda bir geri yükleme testi |
| Denetim kaydı | ✅ MVP | Kritik durum değişiklikleri tetikleyiciyle, aktörle |
| Deneme sınırı | ✅ | PostgreSQL sabit pencere: giriş (IP+e-posta 10/15 dk), 2FA (6/15 dk), kayıt (IP 5/saat), talep (20/saat), mesaj (60/saat), YZ analiz, yükleme. Canlıda ters vekil X-Forwarded-For'u ezmeli. Kullanıcı yoksa da şifre doğrulama maliyeti (zamanlama ile e-posta keşfi zorlaşır) |
| Test verisi | ✅ | Testler geçici DB'de sahte veriyle; gerçek müşteri verisi test ortamına alınmaz |
| YZ veri minimizasyonu | ✅ MVP | Telefon, e-posta, TCKN, IBAN maskelenir; loglara yalnız maskeli metin; harici YZ'ye yalnız maskeli metin |
| Bağımlılıklar | ⏳ | `npm audit` haftalık; kilit dosyası commit'li |
| Dosya yükleme | ✅ | Tür ilk baytlardan (JPEG/PNG/WEBP; SVG/PDF red), 5 MB, makine başına 8, SHA-256 adlandırma, Origin (CSRF) kontrolü, yalnız sahibi yükler/siler; sunumda `nosniff` + kısıtlı CSP; yayından kalkan ilanın fotoğrafı herkese kapanır. Canlı: kalıcı disk/nesne deposu |
| Mesajlaşma | ✅ | Telefon/e-posta/TCKN/IBAN teklif kabulüne kadar maskelenir; yalnız talep sahibi ve konunun tedarikçisi okur/yazar |
| Açık yönlendirme | ✅ | Giriş sonrası `next` yalnız site içi yol |

**Yayın öncesi zorunlu kontrol listesi:** ~~2FA~~ ✅ · ~~deneme sınırı~~ ✅ · ~~CSP~~ ✅ · `APP_ENC_KEY` ayarı · yedek + geri yükleme testi · KVKK metinleri (avukat) · `APP_ENV=production` · `npm audit` temiz · sızma testi (temel OWASP kontrolleri).
