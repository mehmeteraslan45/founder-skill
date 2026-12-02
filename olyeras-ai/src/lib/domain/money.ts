// Tüm tutarlar kuruş cinsinden tam sayı (bigint). Kayan nokta kullanılmaz.
export type Kurus = bigint;

/** "12.345,67" | "12345.67" | "12345" -> kuruş. Geçersizse hata. */
export function parseTL(input: string): Kurus {
  const s = input.trim().replace(/\s|TL|₺/gi, "");
  if (!s) throw new Error("Tutar boş");
  let norm = s;
  if (s.includes(",")) norm = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) norm = s.replace(/\./g, ""); // "60.000" = altmış bin (TR yazımı)
  if (!/^\d+(\.\d{1,2})?$/.test(norm)) throw new Error(`Geçersiz tutar: ${input}`);
  const [lira, kur = ""] = norm.split(".");
  return BigInt(lira) * 100n + BigInt((kur + "00").slice(0, 2));
}

export function formatTL(k: Kurus): string {
  const neg = k < 0n; const a = neg ? -k : k;
  const lira = (a / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const kur = (a % 100n).toString().padStart(2, "0");
  return `${neg ? "-" : ""}${lira},${kur} TL`;
}

/** Bankacı yuvarlaması yerine ticari yuvarlama: yarım kuruş yukarı. bps: 500 = %5 */
export function applyBps(base: Kurus, bps: number): Kurus {
  if (!Number.isInteger(bps) || bps < 0) throw new Error("bps tam sayı olmalı");
  const num = base * BigInt(bps);
  return (num + 5000n) / 10000n;
}

export interface CommissionResult { base: Kurus; rateBps: number; commission: Kurus; vat: Kurus; total: Kurus }

/** Komisyon KDV hariç iş bedeli üzerinden; komisyon hizmetine KDV eklenir (oran mali müşavirce teyit edilecek). */
export function calcCommission(baseExVat: Kurus, rateBps: number, vatBps = 2000): CommissionResult {
  if (baseExVat <= 0n) throw new Error("İş bedeli pozitif olmalı");
  if (rateBps > 3000) throw new Error("Komisyon oranı %30'u aşamaz");
  const commission = applyBps(baseExVat, rateBps);
  const vat = applyBps(commission, vatBps);
  return { base: baseExVat, rateBps, commission, vat, total: commission + vat };
}

/** Hedef aylık net komisyon için gerekli aylık KDV hariç işlem hacmi (yukarı yuvarlanmış). */
export function requiredGmv(targetCommission: Kurus, rateBps: number): Kurus {
  if (rateBps <= 0) throw new Error("Oran pozitif olmalı");
  const t = targetCommission * 10000n;
  const r = BigInt(rateBps);
  return (t + r - 1n) / r;
}
