# PILOT PLAN: Didim, ilk 30 gün

> **Hedefler garanti değildir.** Kurucunun çevresi potansiyeldir; kayıtlı müşteri değildir. Gerçek firmalarla iletişim, yayına alma ve sözleşme imzası **onay gerektirir** (CLAUDE.md §4).

## Ön koşullar (Gün 0, onaylar)
1. Canlı ortam: ai.olyeras.com.tr + barındırma (ARCHITECTURE §4) → **onay**.
2. Avukat: kullanıcı sözleşmesi, hizmet sağlayıcı sözleşmesi, KVKK aydınlatma metni → **onay/harcama**.
3. Mali müşavir: komisyon faturası nasıl kesilecek (şahıs/şirket) → **onay**.
4. İşveren çıkar çatışması kontrol listesi (LEGAL_CHECKLIST) tamamlandı.

## Hedefler ve ölçüm
| Hedef | Sayı | Ölçüm (yönetici paneli) | Gerçekçilik [V] |
|---|---|---|---|
| Aktif inşaat firması (≥1 talep açan) | 10 | `requests` farklı müşteri sayısı | Orta |
| Aktif hafriyat firması (≥1 teklif veren) | 20 | `offers` farklı tedarikçi | Orta-yüksek (tedarik fazla) |
| Kayıtlı makine | 100 | `machines` aktif | Orta: firmaların filosunu girmesi zaman alır; kurucu yerinde girişe yardım etmeli |
| Ücretli ticari işlem | 10 | kabul + tamamlanan + komisyon faturalı | Orta-düşük |
| 50.000 TL brüt komisyon | fizibilite | `commissions` toplamı | **Düşük** (FINANCIAL_MODEL §2: ort. iş ≈100.000 TL gerekir). Ara hedef ≥15.000 TL |

## Hafta hafta
| Hafta | Ne | Kim | Çıktı |
|---|---|---|---|
| 1 | Tedarikçi tarafı: 30 hafriyat/makine firmasıyla yüz yüze/telefon görüşmesi (görüşme metni: SALES_PLAYBOOK), kayıt + makine girişi | Kurucu | 20 tedarikçi, 60+ makine |
| 1 | Talep tarafı: 15 inşaat firmasıyla görüşme, "bir sonraki işinizi buradan isteyin" | Kurucu | 10 firma kayıt |
| 2 | İlk talepler; kurucu her talebi elle takip eder (48 saat içinde ≥3 teklif hedefi) | Kurucu + platform | 10 talep, 30 teklif |
| 3 | Kabuller, iş takibi, komisyon faturaları; her işten sonra 5 dakikalık geri bildirim | Kurucu | 5+ iş |
| 4 | Ölçüm: teklif sayısı/talep, kabul oranı, kaçış ("iş başka yerden yapıldı"), medyan fiyatlar. Karar: devam / pivot | Kurucu + Claude | Pilot raporu |

## Başarı / durdurma kriterleri (30. gün)
- **Devam:** ≥5 tamamlanan iş VE talep başına ort. ≥2 teklif VE ≥3 müşteri ikinci talebi açtı.
- **Pivot:** Teklif var ama kabul yok → fiyat şeffaflığı yetmiyor, koordinasyon (hafriyat paketi) hizmetine odaklan.
- **Durdur/yeniden düşün:** <3 talep → talep tarafında sorun var; WhatsApp-öncelikli akışı dene.

## Firma kayıt formu (platformda: /kayit)
Unvan, hesap türü, sektör, VKN, ilçe, yetkili adı, telefon, e-posta, şifre, KVKK onayı, isteğe bağlı ticari ileti onayı. Pilotta ayrıca elle: vergi levhası, makine ruhsatı/muayene, operatör MYK belgesi, sigorta poliçesi (fotoğraf; Faz 2'de yükleme).

## Kiralama talep formu (platformda: ana sayfa)
Serbest metin (YZ ile otomatik doldurma) → tür, makine, konum, başlangıç, süre veya m³, döküm sahası, operatörlü mü, iş tanımı.

## Genişleme planı (pilot başarılıysa)
| Sıra | Bölge | Neden | Ön koşul |
|---|---|---|---|
| 1 | Bodrum, Milas | Didim'e yakın, yüksek inşaat aktivitesi [V] | Didim'de ≥20 iş/ay |
| 2 | Söke, Kuşadası, Aydın merkez | Aydın ili içi, tedarikçi örtüşmesi | Bölge temsilcisi (komisyon ortaklığı) |
| 3 | İzmir | Büyük pazar, YTRent rekabeti yoğun | Hafriyat paketi ürünleşmiş |
| 4 | Türkiye | - | Self-servis tedarikçi doğrulama, ödeme altyapısı (lisanslı kuruluş) |
