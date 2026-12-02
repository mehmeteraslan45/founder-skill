# OLYERAS — İş Modeli ve Finansal Fizibilite (Aşama 1)

Etiketler: [D] doğrulandı · [V] varsayım · [?] kullanıcıdan/tedarikçiden girdi gerekli.
**Rakam uydurulmadı:** maliyet girdileri sizden/tekliflerden gelene kadar formül ve hesap şablonu verildi.

## 1. İş modeli (öneri)
**Model:** Şef-öncelikli B2B + seçici premium B2C. Gelir kaynakları:
1. HoReCa doğrudan (TR'de İstanbul/İzmir/Bodrum fine-dining) — referans ve geri bildirim için.
2. İhracat: ülke başına bir ithalatçı/distribütör (FSVP/AB ithalat yükünü taşır).
3. B2C: kendi sitesi (sınırlı lot, Privé) — fiyat çıpası ve marka hikâyesi; Trendyol **ana kanal olmamalı** [V: indirim baskısı premium konumu bozar].

**Bunu yapmayalım:** İlk yılda 4+ ürün serisi. Önerilen başlangıç **2 ürün**:
- **EARLY HARVEST (Memecik veya Ayvalık monovarietal, 500 ml koyu cam)** — çiğ/bitiriş, şef ve perakende.
- **CHEF'S FORMAT (aynı veya CORE yağ, 3–5 L teneke/BiB)** — profesyonel mutfak maliyeti için.
Privé, ancak parsel bazlı analiz ve duyusal sonuçlar ayrışırsa (2. hasat) eklenir.

Çeşit kararı [?]: Memecik (yeşil, acı/yakıcı yüksek, Ege) vs Ayvalık (daha yumuşak, balık/deniz ürünleriyle) — **karar duyusal panel + 10 şef kör tadımıyla verilmeli**, hikâyeyle değil.

## 2. Şef satış hunisi ve ölçütler
| Aşama | Ölçüt | Hedef [V] |
|---|---|---|
| Veri tabanı (kamuya açık kaynaklardan, KVKK/GDPR "meşru menfaat" testiyle) | Nitelikli hesap | 150 (TR 50, DE/NL/UK 100) |
| Numune talebi/kabulü | Kabul oranı | %30 |
| Numune → geri bildirim | Dönüş oranı | %60 |
| Geri bildirim → ilk sipariş | Dönüşüm | %20–25 |
| İlk → tekrar sipariş (90 gün) | Tekrar oranı | %50 |
→ 150 hesap × 0,30 × 0,60 × 0,22 ≈ **6 ilk sipariş, ~3 düzenli hesap** ilk döngüde. Huniyi bu gerçekçi sayıyla planlayın.

## 3. Birim ekonomisi formülleri (CFO aracıyla doğrulanacak)
```
Birim maliyet (C) = (zeytin kg fiyatı / randıman) × hacim_L × 0,916 kg/L
                  + sıkım + filtre + depolama + şişe + kapak + etiket + kutu + dolum işçiliği
                  + parti başı analiz maliyeti / parti şişe sayısı
Ex-works (EXW)    = C / (1 − brüt marj hedefi)
İthalatçı/Distr.  = (EXW + navlun + gümrük/vergi) / (1 − distribütör marjı)
HoReCa fiyatı     = Distr. alış / (1 − toptancı marjı)       (doğrudan satışta atlanır)
Perakende (KDV'li)= Distr. alış / (1 − perakende marjı) × (1 + KDV)
Numune maliyeti/sipariş = numune kutusu maliyeti / (kabul→sipariş dönüşümü)   → şef CAC
LTV = yıllık sipariş tutarı × brüt marj × ortalama yıl
```
Yoğunluk 0,916 kg/L zeytinyağı için yaklaşık değer [V].

### Doldurulması gereken girdiler [?]
| Girdi | Kaynak |
|---|---|
| Zeytin TL/kg ve randıman (erken hasat randımanı düşük) | Kendi bahçe / tedarikçi teklifi |
| Fabrika sıkım ücreti, 2 faz | Fabrika teklifi |
| Şişe (500 ml koyu cam), kapak (dökme kontrollü), etiket, kutu — 1.000/5.000 adet | 3 ambalaj teklifi |
| Analiz paketi fiyatı (kimyasal + panel + pestisit) | 2 akredite lab teklifi |
| Navlun: palet İzmir→Rotterdam/Hamburg, kargo numune AB | 2 lojistik teklifi |
| Distribütör marjı hedef pazarda | Distribütör görüşmesi (onaylı iletişim) |

## 4. Chef Sample Box — maliyet şablonu
İçerik önerisi [V]: 2–3 × 100 ml şişe (ürün başına) + tadım kartı (QR → lot sayfası) + analiz özeti.
```
Kutu maliyeti = Σ(100 ml yağ maliyeti + mini şişe + etiket) + kart + kutu + kargo (TR / AB)
Şef CAC        = Kutu maliyeti / 0,22 (numune→sipariş)
Kabul edilebilir = Şef CAC < ilk 12 ay brüt kâr × 0,33
```
Örnek eşik: kutu+kargo AB'ye 25 € ise CAC ≈ 114 €; bir restoran yılda ≥ 345 € brüt kâr bırakmalı [V, örnek].

## 5. MVP yazılım maliyeti
Bkz. `ARCHITECTURE.md` §4 — hedef **ilk 6 ay 0–15 $/ay** (alan adı hariç). Fiyatlar sağlayıcı sayfalarından onay öncesi teyit edilecek [?].

## 6. Fizibilite kararı için eşik
Proje "devam" kararı için: (1) EXW brüt marj ≥ %45, (2) şef CAC ≤ ilk yıl brüt kârın 1/3'ü,
(3) ilk 10 numuneden ≥ 2 sipariş niyeti, (4) en az 1 distribütörden fiyat listesi geri bildirimi.
