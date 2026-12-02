# OLYERAS AI

*Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat.* · olyerasai.com · info@olyeras.com

Türkiye merkezli yapay zekâ, yazılım, araştırma ve inovasyon girişimi. İlk proje: inşaat ve satınalma platformu (pilot: Didim).

Yapay zekâ destekli iş makinesi kiralama, hafriyat, nakliye ve inşaat satınalma platformu. Pilot: Didim.
Durum: **yerel prototip (MVP v0.1)**, canlı değil. Ayrıntı: `docs/STATUS.md`.

## Hızlı başlangıç (yerel)
```bash
cd olyeras-ai
npm install
docker compose up -d                 # veya kendi yerel PostgreSQL'iniz
cp .env.example .env.local           # DATABASE_URL'i düzenleyin
npm run db:migrate
npm run dev                          # http://localhost:3000
```
Yönetici: `/kayit` ile kaydolun, sonra `node scripts/create-admin.mjs <eposta>`.

## Testler (internet, ücretli servis veya gerçek veri gerektirmez)
```bash
npm run test:all      # geçici PostgreSQL + göç + tip kontrolü + birim/entegrasyon testleri
bash scripts/e2e.sh   # üretim derlemesi + tarayıcı uçtan uca akış
```

## Sayfalar
`/` ana sayfa · `/teknolojiler` · `/projeler` · `/projeler/insaat-ve-satinalma` · `/ar-ge` · `/hakkimizda` · `/iletisim` (EN karşılıkları `/en/...`) · `/kiralama` talep + arama + vitrin · `/makineler` katalog ve filtreler · `/makineler/kategori/[slug]` · `/makine/[id]` · `/firma/[id]` · `/favoriler` · `/panel` · `/panel/makine/[id]` · `/talep/[id]` (teklifler + mesajlar) · `/hesap` (2FA) · `/admin`

## MVP kapsamı
Firma üyeliği · makine kaydı · müsaitlik (blok + rezervasyon çakışma engeli) · kiralama/hafriyat/nakliye talebi · YZ destekli talep analizi (kural tabanlı, sağlayıcıdan bağımsız) · teklif toplama · açıklanabilir teklif karşılaştırma + anormal fiyat uyarısı · talep/iş durumu takibi · komisyon tahakkuku · yönetici paneli.

## Yayın
`docs/DEPLOYMENT.md`: Docker (`Dockerfile`, `docker-compose.prod.yml`, `deploy/Caddyfile`), Natro DNS kayıtları, kontrol listesi.

## Yeni proje/sektör eklemek
`src/content/projects.ts` içindeki `PROJECTS` dizisine kayıt ekleyin (TR/EN metin, durum, modüller). Projeler sayfası, proje detay sayfası (TR/EN), dil düğmesi ve site haritası otomatik güncellenir. Durum yalnız gerçeği yansıtmalı (`tests/site.test.ts` denetler).

## Yapı
```
src/app          sayfalar ve sunucu eylemleri (Next.js App Router)
src/lib/domain   para, komisyon, sıralama, anomali, durum makinesi (saf, test edilir)
src/lib/ai       YZ katmanı (kural tabanlı ayrıştırıcı, maskeleme, sağlayıcı arayüzü)
src/lib/db       PostgreSQL erişimi, firma izolasyonu
db/migrations    SQL şema
docs/            proje hafızası
```
