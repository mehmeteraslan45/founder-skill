# BUSINESS MODEL

## 1. Gelir modelleri: ayrı ayrı analiz
| Model | Nasıl | Artı | Eksi / risk | Karar |
|---|---|---|---|---|
| **Tamamlanan kiralamadan komisyon** | Kabul edilen teklifin KDV hariç bedelinin %X'i, tedarikçiye faturalanır | Basit; tedarikçi kazandığında öder | Platform dışı anlaşma; iş bitince tahsilat riski | **MVP ana gelir** (%5 pilot) |
| **Hafriyat ihalesinden hizmet bedeli** | Talep sahibi (müşteri) ihaleyi açtığında veya kabulde sabit/oransal bedel | Büyük işlerde anlamlı; müşteri değer görür (çok teklif) | Müşteri ödemeye direnç; pilotta talep caydırır | Pilotta **ücretsiz**; 2. çeyrekte test |
| **Nakliye organizasyon komisyonu** | Lowbed/kamyon işinde %X veya sefer başı sabit | Sık tekrar eden iş | Düşük birim tutar | Faz 2 |
| **Malzeme tedarik komisyonu** | Malzeme siparişinden %1-3 [V] | Kurucunun satınalma tecrübesi | Düşük marjlı sektör; lojistik/iade sorumluluğu | Faz 3, yalnız aracılık |
| **Kurumsal abonelik** | Otel/inşaat firmasına teklif toplama + onay akışı yazılımı, aylık | Öngörülebilir gelir; platform dışı kaçış etkisiz | Satış döngüsü uzun | Faz 3 |
| **Premium firma üyeliği** | Tedarikçiye öne çıkma, doğrulama rozeti, daha fazla talep | Pazaryeri olgunlaşınca işler | Erken dönemde değer yok, güveni zedeler ("parayla sıralama") | **Bunu yapmayalım** (pilotta) |
| **Filo yönetimi aboneliği** | Tedarikçiye takvim, puantaj, hakediş, fatura takibi | DOZR dersi: yazılım geliri; tedarikçiyi platformda tutar | Geliştirme maliyeti | Faz 2'de ücretsiz, Faz 3'te ücretli |
| **Satınalma yazılımı aboneliği** | Kurumsal abonelik ile birleşir | - | - | Kurumsal abonelikle tek paket |

## 2. Komisyon oranı seçimi
| Oran | Yorum [V] |
|---|---|
| %3 | Kabulü kolay; 50.000 TL/ay için 1,67 M TL hacim gerekir: pilotta gerçekçi değil |
| **%5** | Pilot için önerilen: tedarikçinin "bir günlük kârı" mertebesinde; açıklaması kolay |
| %7 | Hafriyat koordinasyonu (kamyon + döküm) dahil edildiğinde savunulabilir |
| %10 | Yalnız platformun gerçek iş üstlendiği (koordinasyon, tahsilat takibi) işlerde; aksi halde kaçışı artırır |
Detaylı sayılar: FINANCIAL_MODEL.md.

## 3. Platform dışı anlaşmayı azaltan gerçek faydalar
| Fayda | Kimin için | Durum |
|---|---|---|
| Müşteri adının teklif kabulüne kadar gizli olması | Müşteri (pazarlık baskısı yok), platform | **MVP'de var** |
| Rakip fiyatlarının tedarikçilere gizli olması | Müşteri | **MVP'de var** |
| Açıklanabilir karşılaştırma + anormal fiyat uyarısı | Müşteri | **MVP'de var** |
| Çift rezervasyon engeli + müsaitlik takvimi | Tedarikçi | **MVP'de var** |
| Dijital puantaj/hakediş tutanağı (müşteri onaylı) | Tedarikçi: alacağının kanıtı | Faz 2 (şema hazır) |
| Tahsilat/vade takibi ve hatırlatma | Tedarikçi | Faz 2 |
| Belge doğrulama rozeti (operatör, sigorta, muayene) | Müşteri: İSG sorumluluğu | Faz 2 (şema hazır) |
| Değerlendirme geçmişi | İkisi | Faz 2 (şema hazır) |
| Tekrar talep: "aynı firmadan tekrar iste" tek tık | Müşteri | Faz 2 |
Kural: komisyon, platformun sağladığı faydadan küçük kalmalı. Kaçış oranı ölçülür (RISK R-01).

## 4. Yapmayacaklarımız (başlangıç)
Makine satın alma · kredi · depo/ofis · personel · yüksek reklam · ücretli yazılım (ücretsiz katman yeterliyken) · talep oluşmadan altyapı · müşteri parasını hesapta tutma · Kiramak gibi kendi adına kiralama (sorumluluk, sigorta, KDV yükü).

## 5. Sorumluluk dağılımı (sözleşmeye yansıyacak) [?: avukat]
| Konu | Sorumlu |
|---|---|
| Makinenin teknik uygunluğu, muayene, bakım, arıza | Tedarikçi |
| Operatör belgesi (MYK, G sınıfı), SGK, İSG eğitimi | Tedarikçi (işveren) |
| Şantiye İSG koordinasyonu, zemin/altyapı bilgisi | Müşteri (asıl işveren) |
| Hafriyat taşıma izni, döküm sahası | Tedarikçi + müşteri (belediye mevzuatı) [?] |
| Fiyat, vade, tahsilat | Taraflar arasında; platform kayıt tutar |
| Platform | Aracılık, kayıt, eşleştirme, komisyon faturası; işin ifasından sorumlu değil |
