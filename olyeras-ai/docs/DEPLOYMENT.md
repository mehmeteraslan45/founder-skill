# DEPLOYMENT: olyerasai.com yayın rehberi

> Para harcama, sunucu kiralama ve DNS değişikliği **kurucu tarafından** yapılır (hesaplar ve ödeme kurucuda). Bu ortam barındırma servislerine ve Natro paneline erişemez.
> **Mevcut OLYERAS zeytinyağı sitesi ve olyeras.com / olyeras.com.tr DNS kayıtlarına DOKUNULMAZ.** Aşağıdaki tüm kayıtlar yalnız `olyerasai.com` ve `olyerasai.com.tr` içindir. `info@olyeras.com` e-postası etkilenmez.

## 1. Mimari (önerilen, pilot için)
Tek VPS: Docker Compose ile **uygulama (Next.js) + PostgreSQL + Caddy** (otomatik HTTPS). Dosyalar: `Dockerfile`, `docker-compose.prod.yml`, `deploy/Caddyfile`, `.env.production.example`, `scripts/backup.sh`.
- Doğrulandı (2026-12-02, bu ortamda): üretim imajı derlendi (337 MB); `APP_ENV=production` ile çalıştırıldı; göçler otomatik uygulandı; `/`, `/en`, `/kiralama`, `/makineler`, `/kvkk`, `/robots.txt`, `/sitemap.xml`, `/api/health` 200; CSP ve güvenlik başlıkları mevcut; canlıda `noindex` yok.
- Caddy, `olyerasai.com` için Let's Encrypt sertifikasını kendisi alır; `www` ve `.com.tr` adreslerini `https://olyerasai.com`'a 301 ile yönlendirir.

## 2. Sunucu (onay + ödeme gerekir)
| Özellik | Öneri [V] |
|---|---|
| İşletim sistemi | Ubuntu 24.04 LTS |
| Boyut | 2 vCPU, 4 GB RAM, 40 GB SSD (en az 2 GB RAM) |
| Konum | Türkiye veya AB veri merkezi (KVKK yurt dışı aktarım değerlendirmesi: LEGAL_CHECKLIST L-03) |
| Gereken | Sabit IPv4 adresi, SSH anahtarı ile giriş |
| Maliyet | Sağlayıcı fiyatına göre [?]; COSTS.md'ye işlenecek |

## 3. Natro DNS kayıtları
Natro paneli → **Alan Adlarım** → `olyerasai.com` → **DNS Yönetimi** (menü adı değişebilir [?]). `SUNUCU_IP` yerine VPS'in IPv4 adresini yazın.

**olyerasai.com**
| Tür | Ad (Host) | Değer | TTL |
|---|---|---|---|
| A | `@` | `SUNUCU_IP` | 3600 |
| A | `www` | `SUNUCU_IP` | 3600 |
| AAAA | `@` ve `www` | Sunucunun IPv6'sı (varsa; yoksa EKLEMEYİN) | 3600 |
| CAA | `@` | `0 issue "letsencrypt.org"` (isteğe bağlı, önerilir) | 3600 |

**olyerasai.com.tr** (yalnız yönlendirme için)
| Tür | Ad (Host) | Değer | TTL |
|---|---|---|---|
| A | `@` | `SUNUCU_IP` | 3600 |
| A | `www` | `SUNUCU_IP` | 3600 |

Notlar:
- Natro'da bu alan adlarında "park/yönlendirme" veya hazır web barındırma kaydı varsa kaldırılmalı; aksi halde A kaydıyla çakışır.
- `MX` kaydı **eklemeyin**: şu an `olyerasai.com` üzerinde e-posta yok (iletişim `info@olyeras.com`). İleride `@olyerasai.com` e-postası açılırsa MX + SPF + DKIM + DMARC eklenir.
- Yayılma genelde dakikalar-saatler sürer. Kontrol: `dig +short olyerasai.com` → `SUNUCU_IP`.

## 4. Kurulum adımları (sunucuda, ≈30 dk)
```bash
# 1) Temel güvenlik
sudo apt update && sudo apt -y upgrade
sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw --force enable
# 2) Docker (resmî kurulum betiği)
curl -fsSL https://get.docker.com | sudo sh
# 3) Kod (özel depo: salt-okunur deploy key ile)
sudo mkdir -p /opt/olyeras-ai && sudo chown $USER /opt/olyeras-ai
git clone <depo-adresi> /opt/olyeras-ai-src && cp -r /opt/olyeras-ai-src/olyeras-ai/. /opt/olyeras-ai/
cd /opt/olyeras-ai
# 4) Gizli değerler (her biri ayrı, rastgele)
cp .env.production.example .env.production
for k in POSTGRES_PASSWORD SESSION_SECRET APP_ENC_KEY; do sed -i "s|^$k=.*|$k=$(openssl rand -base64 48 | tr -d '\n/+=')|" .env.production; done
chmod 600 .env.production
# 5) Başlat (DNS kayıtları sunucuyu göstermeli; Caddy sertifikayı alır)
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml logs -f app   # "uygulandı: 00x..." ve "Ready" görülmeli
# 6) Yönetici: siteden /kayit ile kaydolun, sonra:
docker compose -f docker-compose.prod.yml exec app node scripts/create-admin.mjs YONETICI_EPOSTA
#    ardından /hesap → iki aşamalı doğrulamayı açın (yönetici paneli canlıda bunu zorunlu tutar)
# 7) Yedek: crontab -e →  15 3 * * *  /opt/olyeras-ai/scripts/backup.sh >> /var/log/olyeras-backup.log 2>&1
```
Güncelleme: `git pull` → dosyaları kopyala → `docker compose -f docker-compose.prod.yml up -d --build` (göçler otomatik).

## 5. Yayın öncesi kontrol listesi
- [ ] DNS: `olyerasai.com`, `www`, `.com.tr` → sunucu IP
- [ ] `https://olyerasai.com/api/health` → `{"ok":true,"db":true}`
- [ ] `https://olyerasai.com.tr` → `https://olyerasai.com`'a 301
- [ ] `.env.production` dolu, izin 600, depoda değil
- [ ] Yönetici hesabında 2FA açık
- [ ] Yedek betiği çalıştı + bir kez geri yükleme denendi
- [ ] KVKK aydınlatma metni avukat onaylı (şu an **taslak** etiketi var) → onay gelince taslak uyarısı kaldırılır
- [ ] Kullanıcı sözleşmesi / hizmet sağlayıcı sözleşmesi yayında (avukat)
- [ ] Google Search Console: alan adı doğrulama (TXT kaydı) + `sitemap.xml` gönderimi (isteğe bağlı)
- [ ] Çalışma süresi izleme (ücretsiz bir uptime servisi, onayla)

## 6. Alternatif: Vercel + yönetilen PostgreSQL
Mümkün, ancak: (1) fotoğraflar sunucu diskinde tutulduğu için kalıcı nesne deposu gerekir (kod değişikliği: `src/lib/uploads.ts`), (2) ücretsiz plan ticari kullanıma uygun olmayabilir [?], (3) veri yurt dışında. Bu yüzden pilot için VPS önerilir.
Vercel seçilirse DNS: `A @ → Vercel'in panelde gösterdiği IP`, `CNAME www → Vercel'in gösterdiği hedef` (değerleri Vercel proje ayarından alın; ezberden yazılmadı).
