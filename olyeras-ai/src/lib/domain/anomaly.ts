// Anormal fiyat tespiti: aynı talepteki tekliflerin medyanı ve MAD (medyan mutlak sapma).
// En az 3 teklif yoksa karar verilmez (yetersiz veri) - sayı uydurulmaz.
export type AnomalyFlag = "cok_dusuk" | "cok_yuksek" | null;

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function detectPriceAnomalies(prices: bigint[], k = 3): { flags: AnomalyFlag[]; enoughData: boolean } {
  if (prices.length < 3) return { flags: prices.map(() => null), enoughData: false };
  const xs = prices.map(Number);
  const med = median(xs);
  const mad = median(xs.map((x) => Math.abs(x - med))) || med * 0.05; // MAD=0 ise %5 tolerans
  const flags = xs.map((x) => {
    const z = (x - med) / (1.4826 * mad);
    return z > k ? "cok_yuksek" : z < -k ? "cok_dusuk" : null;
  }) as AnomalyFlag[];
  return { flags, enoughData: true };
}
