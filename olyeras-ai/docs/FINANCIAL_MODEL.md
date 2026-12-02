# FINANCIAL MODEL

> Tanımlar: **Hacim (GMV)** = kabul edilen işlerin KDV hariç toplam bedeli. **Komisyon geliri** = KDV hariç; faturada +%20 KDV eklenir ve devlete aktarılır, gelir değildir [V: komisyon hizmetine genel KDV oranı %20 varsayıldı; mali müşavir teyidi]. Hesaplar `src/lib/domain/money.ts` ile aynı formüldedir ve testlidir.

## 1. Hedef gelir için gerekli aylık hacim (KDV hariç)
`Hacim = Hedef komisyon / oran`

| Aylık komisyon hedefi | %3 | %5 | %7 | %10 |
|---|---|---|---|---|
| 50.000 TL | 1.666.667 TL | 1.000.000 TL | 714.286 TL | 500.000 TL |
| 100.000 TL | 3.333.333 TL | 2.000.000 TL | 1.428.571 TL | 1.000.000 TL |
| 250.000 TL | 8.333.333 TL | 5.000.000 TL | 3.571.429 TL | 2.500.000 TL |
| 500.000 TL | 16.666.667 TL | 10.000.000 TL | 7.142.857 TL | 5.000.000 TL |

## 2. Gerekli işlem sayısı (%5 komisyonda)
Ortalama iş büyüklüğü **bilinmiyor** (bölgesel fiyat verisi yok, MARKET_RESEARCH §2). Üç senaryo [V]:

| Hedef | Ort. iş 25.000 TL (kısa kiralama) | Ort. iş 75.000 TL (karma) | Ort. iş 200.000 TL (hafriyat ağırlıklı) |
|---|---|---|---|
| 50.000 TL | 40 iş | 14 iş | 5 iş |
| 100.000 TL | 80 | 27 | 10 |
| 250.000 TL | 200 | 67 | 25 |
| 500.000 TL | 400 | 134 | 50 |

**Pilot tutarlılık kontrolü:** "İlk 10 ücretli işlem" ile "50.000 TL/ay" hedefinin birlikte tutması için ortalama komisyon 5.000 TL, yani %5'te **ortalama iş ≈100.000 TL** gerekir. Bu ancak hafriyat işleri ağırlıktaysa olur. Kısa makine kiralamalarıyla 10 işlem ≈12.500 TL komisyon getirir. İlk 30 günde 50.000 TL **iddialı**; gerçekçi ara hedef: 10 iş ve ≥15.000 TL faturalanmış komisyon [V].

## 3. Tahsilat riski
Komisyon iş bitiminde tedarikçiye faturalanır, vade 30 gün (MVP varsayılanı). Tahsil edilemeyen oran **k** ise etkin gelir = komisyon × (1-k).
| k | 50.000 TL hedef için gereken tahakkuk |
|---|---|
| %5 | 52.632 TL |
| %10 | 55.556 TL |
| %20 | 62.500 TL |
Azaltma: kabulde tedarikçinin komisyon koşulunu onaylaması (sözleşme), vadesi geçenin yeni teklif verememesi, ileride kartla otomatik tahsil (ödeme kuruluşu üzerinden, onay gerekir).

## 4. Gelirden net kâra
```
Brüt komisyon (KDV hariç)            A
- Tahsil edilemeyen (k × A)
- Değişken maliyet: YZ API, SMS/WhatsApp ileti, ödeme komisyonu (varsa)
- Sabit işletme: barındırma, alan adı, e-fatura entegratörü, mali müşavir, telefon/yakıt
= Vergi öncesi kâr                    B
- Gelir/kurumlar vergisi (şahıs: artan oranlı; Ltd/AŞ: kurumlar vergisi) [?: mali müşavir]
= Net kâr
KDV: tahsil edilen KDV - indirilecek KDV = ödenecek KDV (gelir değil, nakit akışında ayrı izlenir)
```
### Sabit maliyet tablosu (rakamlar teklif/teyit bekliyor; uydurulmadı)
| Kalem | Tutar | Durum |
|---|---|---|
| Barındırma + DB (ücretsiz katman) | 0 TL | [V] sağlayıcı sayfasından teyit |
| Alan adı | Mevcut olyeras.com.tr; alt alan adı ek ücretsiz [V] | |
| E-fatura/e-arşiv entegratörü | [?] teklif | Şirket kuruluşuyla |
| Mali müşavir | [?] teklif | Şirket kuruluşuyla |
| YZ API | 0 TL (MVP kural tabanlı) | Harici sağlayıcı açılırsa onay |
| WhatsApp Business Platform | [?] konuşma başı ücret | Faz 2, onay |

**Örnek (yalnız yöntem göstermek için):** A = 50.000 TL, k = %10, değişken 1.000 TL, sabit S TL ise B = 44.000 - S. S'yi teklifler gelince dolduracağız.

## 5. Birim ekonomisi
- **Firma edinme maliyeti (CAC):** Pilotta para harcanmaz; maliyet kurucunun zamanı (görüşme başına ≈1 saat [V]). 20 görüşme → 10 aktif firma hedefi.
- **LTV (tedarikçi):** yıllık iş sayısı × ort. komisyon × tutunma yılı. Pilotun 30 günlük verisiyle hesaplanacak.
- **Eşik:** Sabit maliyet S ≤ aylık brüt komisyonun %30'u olmadan ücretli hizmete geçilmez.
