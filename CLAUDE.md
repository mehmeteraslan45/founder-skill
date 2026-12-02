# CLAUDE.md — OLYERAS Proje Anayasası (TASLAK v0.1)

> Not: 2026-12-02 tarihinde depoda CLAUDE.md bulunamadı. Bu taslak, kullanıcının
> "OLYERAS — Ana İşletme ve Marka Talimatı" tercihlerinden türetildi. Kullanıcı kendi
> CLAUDE.md'sini sağlarsa bu dosya onunla değiştirilir.

## Amaç
Türkiye'den çıkan, izlenebilir, kanıta dayalı premium zeytinyağını (OLYERAS) şeflerin,
fine-dining restoranların, gurme mağazaların ve distribütörlerin mutfağına sokmak.
Öncelik sırası: zeytin → hasat → üretim → kimyasal → duyusal → gastronomik karakter →
izlenebilirlik → hikâye → ambalaj → pazarlama.

## Çalışma kuralları
1. Doğrulanmış bilgi ile varsayımı her dokümanda ayrı işaretle: **[DOĞRULANDI: kaynak]**, **[VARSAYIM]**, **[DOĞRULANACAK]**.
2. Bilgi uydurma. Kaynak yoksa "bulunamadı" yaz.
3. Sayısal düşün: maliyet, marj, MOQ, ROI, CAC, LTV. Girdi yoksa formülü ver, rakam uydurma.
4. Zayıf fikre açıkça "Bunu yapmayalım" de, alternatif sun.
5. Kanıtsız üstünlük ifadesi kullanma ("en iyi", "efsane" vb.).
6. Az token: gereksiz tekrar yok, araştırma kaynaklarıyla dosyaya yazılır.

## Onay gerektiren işlemler (kullanıcı onayı olmadan YAPILMAZ)
- Ücretli servis/abonelik, alan adı satın alma
- Marka başvurusu (TÜRKPATENT, EUIPO, WIPO/Madrid, USPTO)
- Gerçek müşteri/şef/distribütör ile iletişim (e-posta, DM, numune gönderimi)
- Canlı yayına alma (deploy), DNS değişikliği
- Ödeme işlemi, ödeme altyapısı aktivasyonu
Bekleyen onaylar `STATUS.md` → "Onay Bekleyenler" bölümünde tutulur.

## Proje dokümantasyonu
| Dosya | İçerik |
|---|---|
| `STATUS.md` | Aşama aşama ilerleme, onay bekleyenler, sonraki adım |
| `olyeras/docs/RESEARCH.md` | Rakip (TR + dünya), marka/isim hakkı, hukuki gereklilikler — kaynaklı |
| `olyeras/docs/BUSINESS_MODEL.md` | İş modeli, ürün mimarisi, şef satış hunisi, fiyat merdiveni, finansal fizibilite |
| `olyeras/docs/ARCHITECTURE.md` | Teknik mimari, güvenlik, maliyet, veritabanı tasarımı |
| `olyeras/docs/MVP_PLAN.md` | MVP kapsamı, aşamalar, başarı ölçütleri |
| `olyeras/db/schema.sql` | PostgreSQL şeması (izlenebilirlik + B2B CRM) |
| `olyeras/scripts/test_db.sh` | Yerel şema testi (internet/ücret gerektirmez) |

## Teknik ilkeler
- Varsayılan: düşük maliyet, yönetilen PostgreSQL, statik-öncelikli web, sunucusuz API.
- Kişisel veri: KVKK + GDPR (hukuki dayanak, rıza tarihi, saklama süresi şemada zorunlu).
- Gizli bilgiler `.env` içinde, asla commit edilmez.
- Her değişiklikten sonra `olyeras/scripts/test_db.sh` ve `pytest tests` çalıştırılır.
- Depodaki `skills/` (founder-skill) araç setidir; OLYERAS çalışması `olyeras/` altında tutulur.
