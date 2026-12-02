# STATUS: OLYERAS AI

## Aşama 1: Araştırma + MVP prototipi (2026-12-02) ✅
### Tamamlanan
- Marka kararı uygulandı: tek marka **OLYERAS AI**; CLAUDE.md v1.0 yazıldı (eski alt marka adları projede hiç kullanılmamıştı; yasak listesi eklendi). Gıda çalışması `olyeras/` askıda ve ayrı.
- 22 belge `olyeras-ai/docs/` altında + README. Kaynaklar tarihli: SOURCES.md.
- Yerel prototip (`olyeras-ai/`): Next.js 16 + TS + Tailwind 4 + PostgreSQL 16, modüler monolit, PWA manifest.
  - Firma üyeliği, giriş/çıkış, makine kaydı, müsaitlik (blok + rezervasyon), kiralama/hafriyat/nakliye talebi, YZ talep analizi (kural tabanlı, maskeleme, harici YZ hatasında düşüş), teklif toplama, açıklanabilir karşılaştırma + anormal fiyat uyarısı, durum takibi, komisyon tahakkuku, yönetici paneli.
- **Testler:** `npm run test:all` → tip kontrolü + **19 test geçti** (birim + gerçek PG entegrasyon: firma izolasyonu, rakip fiyat gizliliği, çift rezervasyon DB engeli + işlem geri alma, komisyon, denetim kaydı, durum geçişleri). `bash scripts/e2e.sh` → **tarayıcı uçtan uca geçti** (kayıt → YZ ile talep → makine → teklif → kabul → %5 komisyon 2.250 TL → yönetici → mobil 390 px taşma yok). Kök `pytest tests` 29/29.

### Sorunlar / sınırlar (açıkça)
- **Resmî marka veritabanları (TÜRKPATENT/EPATS, WIPO, TMview, EUIPO) ve Ticaret Sicili bu ortamdan açılamadı → resmî marka araştırması YAPILMADI.** Web taramasında "OLYERAS"/"OLYERAS AI" birebir sonuç yok.
- Mevcut tescilin (2022/045952) güncel durumu ve 35. sınıf listesi doğrulanmadı (kullanıcı beyanı).
- Rakiplerden MachineGo, STRELA AI, MakineGönder, Altyüklenici, Yapivox, LOTX için kaynak bulunamadı. Uygulama yorumları/şikâyet analizi yapılmadı.
- Didim bölgesel fiyat verisi kamuya açık değil; finansal model senaryo bazlı.
- Tescil ücreti (7.010 TL) yalnız ikincil kaynaklarda.
- Test sırasında bulunan hata düzeltildi: "60.000" (TR binlik yazımı) reddediliyordu.

- Önizleme turunda (2026-12-02) bulunan ve düzeltilen hatalar: (1) makinesi olmayan tedarikçi teklif veremiyordu (boş sayı alanı 0'a çevriliyordu, yabancı anahtar hatası); (2) YZ "yarın" ipucunu tarihe yazmıyordu. E2E artık 2 tedarikçili karşılaştırmayı ve bu iki durumu da test ediyor; `SHOT_DIR` ile önizleme görüntüleri alınabiliyor.

### Değişiklikler
- Kök `tests/test_repo.py`: metin taraması `node_modules`/`.next` hariç (D-012).

## Aşama A: Herkese açık makine kataloğu (2026-12-02) ✅
### Tamamlanan
- Sahibinden tarzı karma model (D-013): ilan/arama deneyimi + "Teklif iste"; telefon/e-posta/VKN hiçbir herkese açık sayfada yok.
- Sayfalar: `/makineler` (arama + filtre: ilçe, müsait tarih aralığı, operatör, min. yıl, min. kapasite, maks. günlük fiyat, sıralama, sayfalama), `/makineler/kategori/[slug]`, `/makine/[id]` (teknik bilgiler, 5 haftalık müsaitlik takvimi, dolu güne uyarı, makineye özel teklif formu, benzer makineler), `/firma/[id]` (filo, tamamlanan iş, değerlendirmeler). Ana sayfa: arama kutusu, kategori vitrini, son eklenen makineler. Panel: ilan başlığı/açıklama/konum/yayın seçeneği, "size özel" talep işareti.
- Makineye özel talep: "diğer firmalardan da teklif al" kapalıysa talep yalnız ilan sahibine görünür; başka firma göremez ve teklif veremez.
- SEO: kategori/makine/firma meta etiketleri, `sitemap.xml`, `robots.txt` (canlı dışı ortamda dizine kapalı). Güvenlik: girişte açık yönlendirme engeli (`next` yalnız site içi yol), arama metninde LIKE joker kaçışı.
- Göç: `002_catalog.sql`.
### Testler
- `npm run test:all`: **26 test geçti** (yeni 7 katalog testi: filtreler, yayında olmayan ilan, sıralama, müsaitlik filtresi, başka firmanın makinesine blok engeli, herkese açık veride iletişim/VKN yok, hedefli talep görünürlüğü).
- `bash scripts/e2e.sh`: geçti; katalog göz atma, filtre, makine sayfası, firma profili, makineden özel talep, başka firmaya 404, mobilde 3 sayfada taşma kontrolü.
- Test sırasında bulunup düzeltilen: uzun ilan başlığı mobilde kartı taşırıyordu; firma sayfası 24'ten fazla makinede eksik gösterecekti; kapasite "3.5" yerine "3,5".

## Aşama B + yayın öncesi güvenlik (2026-12-02) ✅
### Tamamlanan
- **Fotoğraf:** panelden yükleme/silme (`/panel/makine/[id]`), katalog kartında kapak, makine sayfasında galeri.
- **Panelde makine yönetimi:** başlık, açıklama, fiyat, yayında/aktif; takvimde gün kapatma/açma (bakım, dış iş).
- **Favoriler** (`/favoriler`), **kayıtlı arama** (katalogda "Aramayı kaydet", panelde "N yeni" rozeti).
- **Mesajlaşma:** talep sayfasında tedarikçi soru sorar, müşteri yanıtlar; iletişim bilgisi kabulden önce otomatik gizlenir; panelde okunmamış uyarısı. Müşteri, teklif veren her tedarikçiyle ayrı konuşur (kimlik kabule kadar "Tedarikçi A/B").
- **Güvenlik:** iki aşamalı doğrulama (`/hesap`, `/giris/dogrulama`), deneme sınırları, CSP, girişte zamanlama dengeleme. Ayrıntı: SECURITY.md.
- Göç: `003_engagement_security.sql`.
### Testler
- `npm run test:all`: **40 test geçti** (yeni: RFC 6238 vektörleri, secret şifreleme/kurcalama, dosya türü tespiti, kayıtlı arama yolu doğrulama, 2FA giriş + tekrar oynatma, deneme sınırı, favori, kayıtlı arama "yeni" sayısı, mesaj maskeleme ve üçüncü firma erişim reddi, fotoğraf yetki/tür/adet, makine ve takvim yetkisi).
- `bash scripts/e2e.sh`: geçti; gerçek JPEG yükleme + sahte dosya reddi, takvim kapatma, kayıtlı arama, favori, maskeli mesajlaşma, yöneticinin 2FA kurup kodla girişi, kodsuz oturumun yönetici paneline giremediği.
- Bulunup düzeltilen: yükleme sonrası yönlendirme iç adrese (localhost) gidip oturumu düşürüyordu → göreli yönlendirme; favoriler/firma sayfası büyük katalogda eksik gösterecekti → kimlik/firma filtresi; derleme uyarıları giderildi.

## Kurumsal site + yayın paketi (2026-12-02) ✅
- Kurumsal ana sayfa `/` (TR) ve `/en` (EN): hero + slogan, 8 platform (dürüst durum etiketleri), nasıl çalışır, ilkeler, pilot çağrısı, info@olyeras.com. Sahte müşteri/istatistik yok.
- Kimlik v2: lacivert/siyah/beyaz/elektrik mavisi; kontrastlar ölçüldü. Logo ve favicon güncellendi. Uygulama ana sayfası `/kiralama`'ya taşındı.
- SEO: TR/EN ayrı kök yerleşim (`html lang`), hreflang, canonical, Open Graph, sitemap (olyerasai.com), robots (yalnız canlıda açık).
- KVKK aydınlatma metni **taslağı** (`/kvkk`, "taslak" uyarılı).
- Fotoğraf yüklemede EXIF/XMP/IPTC (GPS) temizliği (3 yeni test).
- Yayın paketi: `Dockerfile` (standalone, root olmayan kullanıcı, sağlık kontrolü, açılışta göç), `docker-compose.prod.yml` (PG dışarı kapalı), `deploy/Caddyfile` (HTTPS + .com.tr/www 301), `scripts/backup.sh`, `docs/DEPLOYMENT.md` (Natro DNS).
- **Doğrulama:** imaj bu ortamda derlendi ve üretim kipinde çalıştırıldı (vekil için geçici Dockerfile kopyası kullanıldı; üretim dosyası değişmedi). Testler 43/43, E2E geçti (TR/EN, lang, CSP, iletişim, mobil taşma dahil).

## Kimlik genişletme (2026-12-02) ✅
- Ana sayfa: "Yapay zekâ ile geleceği geliştiriyoruz." + açıklama + slogan "Çözüm Üret. Kolaylaştır. Geliştir. Fark Yarat."; bölümler: teknolojiler (durumlu), ilk proje kartı, gelecekteki sektörler (keşif), değerler, iletişim.
- Menü: Ana Sayfa · Teknolojilerimiz · Projelerimiz · Ar-Ge ve İnovasyon · Hakkımızda · İletişim · Platforma Giriş; mobilde JS gerektirmeyen açılır menü; dil düğmesi sayfanın karşılığına gider.
- Yeni sayfalar (TR/EN): `/teknolojiler`, `/projeler`, `/projeler/insaat-ve-satinalma` (8 modül + durumlar; uygulamaya bağlantı), `/ar-ge`, `/hakkimizda` (misyon, vizyon, değerler, "bugün neredeyiz"), `/iletisim`.
- Modüler proje kaydı `src/content/projects.ts`; sektörler (tarım, otelcilik, sanayi, lojistik, enerji) "Keşif aşamasında".
- Misyon/vizyon CLAUDE.md §0.1'e kalıcı eklendi. Mevcut tasarım, renkler ve uygulama kodu korundu.
- Testler: 49/49 (yeni 6 içerik kuralı testi: TR/EN eşliği, geçersiz durum yok, sahte istatistik yok, sektörler proje değil, dil eşleme). E2E geçti (menüde 5 sayfa gezintisi, proje sayfası, TR→EN karşılık, mobil menü, 6 sayfada taşma kontrolü).

## Onay bekleyenler
| İşlem | Belge |
|---|---|
| Marka başvurusu OLYERAS AI (9+35+42, ≈15.800 TL harç) | TRADEMARK_APPLICATION |
| Avukat + mali müşavir teklifleri | LEGAL_CHECKLIST, COSTS |
| Barındırma (VPS) + olyerasai.com DNS kaydı + canlı yayın | ARCHITECTURE §4 |
| Pilot firmalarla iletişim (görüşme metinleri hazır) | SALES_PLAYBOOK, PILOT_PLAN |
| D-007 şirket/sahiplik, D-009 tanıtım komisyonu | DECISIONS |

## Sonraki adım
**Onaysız sıradakiler:** iş emri + günlük puantaj + hakediş (P-04/P-05), değerlendirme formu (P-07), ilan şikâyet/kaldırma (K-07, L-01b), e-posta bildirimleri (P-09, gönderim sağlayıcısı onaylı). **Onay gerektiren:** canlı test ortamı (VPS + olyerasai.com).

## Önceki plan: Aşama 1.5
1. Kurucudan: B-01 (EPATS sonuçları), B-02 (rakip linkleri), B-03, B-04.
2. Claude (onaysız yapılabilir): P-01 2FA, P-02 rate limit, P-03 CSP, P-04/P-05 iş emri + puantaj + hakediş, P-10 takvim arayüzü.
3. Onay gelirse: VPS kurulumu ve yayın hazırlığı.
