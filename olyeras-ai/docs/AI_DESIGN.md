# AI DESIGN

## İlkeler (değişmez)
1. YZ **fiyat, stok, müsaitlik üretmez**. Bu alanlar yalnız firmaların girdiği kayıtlardan gelir. `ParsedRequest` tipinde bu alanlar bilinçli olarak yoktur (testli).
2. Teknik güvenlik, kaldırma kapasitesi, operatör yeterliliği ve İSG kararları **insan onaylı**dır (`work_orders.safety_check_by`, `operators.cert_verified_at`, `documents.verified_by`).
3. YZ kapalı/hatalıyken sistem çalışır: harici sağlayıcı hata verirse kural tabanlı ayrıştırıcıya düşülür; form elle doldurulabilir (testli).
4. Veri minimizasyonu: YZ'ye ve loglara giden metin önce maskelenir; 2.000 karakter sınırı.
5. Sağlayıcıdan bağımsız: `RequestParser` arayüzü; `AI_PROVIDER=none|anthropic|openai` (harici sağlayıcı açmak = ücret + yurt dışı aktarım = **onay**).

## Görevler
| Görev | MVP | Yöntem |
|---|---|---|
| Doğal dil talebi analiz → yapılandırılmış form | ✅ | Kural tabanlı TR ayrıştırıcı: tür, kategori (15), süre, m³, operatör, Didim mahalleleri, başlangıç ipucu |
| Eksik bilgileri sorma | ✅ | `missing` + `questions` listesi formda gösterilir |
| Uygun makine seçenekleri | ✅ kısmi | Kategori önerisi; kapasite eşleştirme Faz 2 (makine `capacity_value/unit`) |
| Teklif sıralama (fiyat, teslim, vade, puan) | ✅ | Deterministik, açıklanabilir ağırlıklı puan + gerekçeler; yakıt/nakliye hariçse uyarı (maliyet uydurulmaz) |
| Anormal fiyat tespiti | ✅ | Medyan + MAD; <3 teklifte karar yok |
| Müsait firmaları eşleştirme | ⏳ Faz 2 | Kategori + konum + takvim sorgusu (DB), YZ değil |
| Konum ve nakliye maliyeti | ⏳ Faz 2 | Mesafe hesaplanır; maliyet yalnız tedarikçi teklifinden |
| Sesli mesajı yazıya çevirme | ⏳ Faz 2 | Konuşma tanıma sağlayıcısı (onay); WhatsApp sesli mesajı |
| Yöneticiye ticari rapor | ⏳ Faz 2 | SQL ile hesaplanan rakamlar + LLM yalnız metin özetler (rakam üretmez) |

## Harici LLM eklendiğinde
- Çıktı JSON şemasıyla doğrulanır (zod); şemaya uymayan çıktı reddedilir → kural tabanlıya düşülür.
- Sistem talimatı: "Fiyat, müsaitlik, firma adı üretme; bilinmeyeni null bırak, soru sor."
- `ai_events`: sağlayıcı, model, süre, hata, maskeli girdi. Aylık maliyet tavanı COSTS.md'de onaylanır.
- Değerlendirme seti: pilot taleplerinden (maskeli) 50 örnek; kural tabanlıya göre alan doğruluğu ölçülmeden geçiş yapılmaz.
