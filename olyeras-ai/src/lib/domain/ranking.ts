// Teklif karşılaştırma: şeffaf, açıklanabilir puanlama. YZ değil, deterministik kural.
export interface OfferInput {
  id: number; priceKurus: bigint; vatBps: number; includesFuel: boolean; includesTransport: boolean;
  leadTimeDays: number; paymentTermDays: number; supplierScore?: number | null; // 1-5
}
export interface RankWeights { price: number; lead: number; payment: number; reputation: number }
export const DEFAULT_WEIGHTS: RankWeights = { price: 0.55, lead: 0.2, payment: 0.1, reputation: 0.15 };

export interface RankedOffer extends OfferInput { score: number; reasons: string[]; comparablePriceKurus: bigint }

/**
 * Yakıt/nakliye dahil olmayan teklifler için karşılaştırılabilir fiyata EK MALİYET UYDURULMAZ;
 * bunun yerine fiyat aynı kalır ve gerekçeye uyarı eklenir. Müşteri karar verir.
 */
export function rankOffers(offers: OfferInput[], w: RankWeights = DEFAULT_WEIGHTS): RankedOffer[] {
  if (offers.length === 0) return [];
  const prices = offers.map((o) => Number(o.priceKurus));
  const minP = Math.min(...prices), maxP = Math.max(...prices);
  const leads = offers.map((o) => o.leadTimeDays);
  const minL = Math.min(...leads), maxL = Math.max(...leads);
  const terms = offers.map((o) => o.paymentTermDays);
  const minT = Math.min(...terms), maxT = Math.max(...terms);
  const norm = (v: number, lo: number, hi: number, higherIsBetter: boolean) =>
    hi === lo ? 1 : higherIsBetter ? (v - lo) / (hi - lo) : (hi - v) / (hi - lo);

  return offers
    .map((o) => {
      const reasons: string[] = [];
      const sp = norm(Number(o.priceKurus), minP, maxP, false);
      const sl = norm(o.leadTimeDays, minL, maxL, false);
      const st = norm(o.paymentTermDays, minT, maxT, true);
      const sr = o.supplierScore ? (o.supplierScore - 1) / 4 : 0.5;
      if (Number(o.priceKurus) === minP) reasons.push("En düşük fiyat");
      if (o.leadTimeDays === minL) reasons.push("En hızlı başlangıç");
      if (o.paymentTermDays === maxT && maxT > 0) reasons.push("En uzun ödeme vadesi");
      if (!o.includesFuel) reasons.push("Dikkat: yakıt dahil değil");
      if (!o.includesTransport) reasons.push("Dikkat: nakliye dahil değil");
      if (!o.supplierScore) reasons.push("Henüz değerlendirme yok");
      const score = Math.round((w.price * sp + w.lead * sl + w.payment * st + w.reputation * sr) * 1000) / 10;
      return { ...o, score, reasons, comparablePriceKurus: o.priceKurus };
    })
    .sort((a, b) => b.score - a.score || Number(a.priceKurus - b.priceKurus));
}
