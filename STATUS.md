# STATUS: OLYERAS

## Aşama 1: Ortam, araştırma temeli, mimari (2026-12-02) ✅
- [x] Ortam incelendi: Python 3.13, Node 22, PostgreSQL 16, Docker 29; mevcut 29 test geçti (depo kuralı: uzun tire yasak, uyuldu).
- [x] **CLAUDE.md depoda yoktu** → OLYERAS talimatlarından taslak anayasa oluşturuldu (kullanıcı onayı/değişikliği bekliyor).
- [x] RESEARCH.md: TR (6) ve dünya (2) rakip, marka ön tarama, TR/AB/ABD mevzuatı: kaynaklı.
- [x] BUSINESS_MODEL.md: 2 ürünlü başlangıç, şef hunisi, birim ekonomisi formülleri, numune kutusu CAC şablonu.
- [x] ARCHITECTURE.md + db/schema.sql: izlenebilirlik + B2B CRM, KVKK alanları, geri çağırma görünümü.
- [x] Yerel test altyapısı: `olyeras/scripts/test_db.sh` → **GEÇTİ**.

### Açık / doğrulanmamış
- Marka veritabanları (TÜRKPATENT/EUIPO/WIPO/USPTO) ve alan adları bu ortamdan sorgulanamadı (konteyner DNS yok).
- Rakip fiyatları (TR), Michelin kullanım kanıtı, İtalya/Yunanistan/Portekiz/ABD/Avustralya markaları.
- UK ve Körfez mevzuatı; TGK 2017/26 son değişiklik tarihi.
- Tüm maliyet girdileri (teklif gerekli): rakam uydurulmadı.

## Onay Bekleyenler
| İşlem | Neden | Maliyet |
|---|---|---|
| Taslak CLAUDE.md'nin kabulü | Anayasa | 0 |
| Alan adı satın alma | Yayın için | Yıllık ücret |
| Marka başvurusu (TÜRKPATENT → Madrid) | İsim koruması | Resmi harç + vekil |
| Lab analizi | Ürün kanıtı | Teklife göre |
| Şef numune gönderimi / iletişim | Pilot | Numune + kargo |

## Sonraki adım: Aşama 2
1. Rakip derinleştirme (fiyat, şef ilişkileri, dünya markaları) + UK/Körfez mevzuatı.
2. Yerel MVP uygulaması: QR lot sayfası, numune formu, iç panel (yerelde, yayınsız).
3. Kurucudan: maliyet teklifleri ve marka veritabanı sorgu sonuçları.
