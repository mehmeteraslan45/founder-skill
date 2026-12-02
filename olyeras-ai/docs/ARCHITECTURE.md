# ARCHITECTURE

## 1. Yaklaşım: modüler monolit
Tek Next.js uygulaması + tek PostgreSQL. Mikroservis **yok** (pilot ölçeğinde gereksiz maliyet ve karmaşıklık). Modül sınırları klasör ve fonksiyon düzeyinde:

```
Tarayıcı / PWA ──► Next.js (App Router, sunucu bileşenleri + sunucu eylemleri)
                     ├─ src/app            arayüz, form doğrulama (zod)
                     ├─ src/lib/domain     saf iş kuralları: para, komisyon, sıralama, anomali, durum makinesi
                     ├─ src/lib/ai         YZ katmanı: maskeleme → sağlayıcı (kural tabanlı | harici) → doğrulama
                     ├─ src/lib/db/repo    veri erişimi + firma izolasyonu + işlemler
                     └─ /api/health        sağlık kontrolü
                   ──► PostgreSQL 16 (kısıtlar: çift rezervasyon, durum, para; tetikleyici: denetim kaydı)
Faz 2: WhatsApp Business Platform (webhook) · e-fatura entegratörü · nesne deposu (belgeler) · e-posta
```

## 2. Sürümler (2026-12-02, npm registry'den kontrol edildi)
| Paket | Sürüm | Not |
|---|---|---|
| next | 16.4.6 | App Router, sunucu eylemleri |
| react / react-dom | 19.3.1 | |
| typescript | 5.9.x | 7.0.2 mevcut, ancak Next 16 uyumu doğrulanmadığı için 5.9 seçildi (DECISIONS D-005) |
| tailwindcss | 4.3.5 | CSS-öncelikli tema tokenları |
| pg | 8.23.1 | ORM yok: açık SQL (performans + şeffaflık) |
| zod | 4.x | girdi doğrulama |
| vitest | 5.1.2 | birim + entegrasyon |
| PostgreSQL | 16 | btree_gist, pgcrypto |

## 3. Ortamlar
| Ortam | Veritabanı | Veri | YZ | Erişim |
|---|---|---|---|---|
| local | docker compose (5433) veya yerel PG | Sahte/test | none | Geliştirici |
| test | Her çalıştırmada geçici PG (scripts/pg-temp.sh), sonra silinir | Otomatik test verisi | none | CI / yerel |
| production | Yönetilen PG (AB/TR bölgesi tercih) | Gerçek | Onaylı sağlayıcı | **Onay gerekir**; `APP_ENV=production`, `noindex` kalkar, güvenli çerez |
Göç aracı canlı görünen bir URL'ye `APP_ENV=production` olmadan çalışmaz.

## 4. Barındırma seçenekleri (karar onay bekliyor; fiyatlar teyit edilecek)
| Seçenek | Artı | Eksi |
|---|---|---|
| Vercel (ücretsiz/hobby) + Neon/Supabase PG ücretsiz katman | Sıfır operasyon, hızlı | Hobby planı ticari kullanıma uygun olmayabilir [?]; veri yurt dışı (KVKK L-03) |
| Tek VPS (TR veya AB) + Docker (Next + PG) | Düşük sabit maliyet, veri yeri kontrolü | Yedek, güncelleme, güvenlik bizde |
| **Öneri [V]:** Pilot için tek küçük VPS (TR veri merkezi) + günlük şifreli yedek; trafik artınca yönetilen PG | KVKK aktarım sorununu azaltır | Kurulum 1 gün |
Alan adı: `olyerasai.com` (ana), `olyerasai.com.tr` → 301 yönlendirme; sağlayıcı Natro. Kayıtlar ve kurulum: `DEPLOYMENT.md`. Üretim paketi: `Dockerfile` (standalone), `docker-compose.prod.yml` (uygulama + PG + Caddy/HTTPS). Mevcut olyeras.com(.tr) kayıtlarına dokunulmaz.

## 5. Ölçeklenme yolu
1. Okuma ağırlıklı sayfalar önbellek; DB bağlantı havuzu (max 5) → PgBouncer.
2. Arka plan işleri (bildirim, hatırlatma, YZ raporu): önce PG tabanlı kuyruk (`SKIP LOCKED`), sonra gerekirse ayrı worker.
3. Çok bölge/çok sektör: `companies.city/district`, `machine_categories.parent_id` hazır; sektör alanı genişletilebilir.
4. Modül sınırları korunursa ayrı servise ayırma ileride mümkün; şimdi gerek yok.

## 6. Mevcut Olyeras sistemi ile ilişki
Hiçbir paylaşım yok: ayrı klasör, ayrı veritabanı, ayrı çerez adı (`oai_session`), ayrı ortam değişkenleri. Ortak olan yalnız marka ve kök alan adı.
