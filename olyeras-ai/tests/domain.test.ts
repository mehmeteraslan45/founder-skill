import { describe, it, expect } from "vitest";
import { parseTL, formatTL, calcCommission, requiredGmv, applyBps } from "@/lib/domain/money";
import { rankOffers } from "@/lib/domain/ranking";
import { detectPriceAnomalies } from "@/lib/domain/anomaly";
import { canTransition } from "@/lib/domain/status";

describe("para", () => {
  it("TL metnini kuruşa çevirir", () => {
    expect(parseTL("12.345,67")).toBe(1234567n);
    expect(parseTL("12345.5")).toBe(1234550n);
    expect(parseTL("60.000")).toBe(6000000n);
    expect(parseTL("1.250.000")).toBe(125000000n);
    expect(parseTL("100 TL")).toBe(10000n);
    expect(() => parseTL("12,345,6")).toThrow();
  });
  it("biçimlendirir", () => { expect(formatTL(123456789n)).toBe("1.234.567,89 TL"); });
  it("kayan nokta hatası yok (0,1+0,2 tipi)", () => { expect(applyBps(10n, 3333)).toBe(3n); expect(applyBps(15n, 3333)).toBe(5n); });
  it("%5 komisyon + %20 KDV", () => {
    const r = calcCommission(parseTL("100.000"), 500);
    expect(r.commission).toBe(500000n); expect(r.vat).toBe(100000n); expect(r.total).toBe(600000n);
  });
  it("hedef için gerekli hacim", () => {
    expect(requiredGmv(parseTL("50.000"), 500)).toBe(parseTL("1.000.000"));
    expect(requiredGmv(parseTL("50.000"), 300)).toBe(166666667n); // 1.666.666,67 TL (yukarı yuvarlanır)
    expect(requiredGmv(parseTL("500.000"), 1000)).toBe(parseTL("5.000.000"));
  });
});

describe("teklif sıralama", () => {
  const base = { vatBps: 2000, includesFuel: true, includesTransport: true, supplierScore: 4 };
  it("ucuz ve hızlı teklif önde; gerekçeler açık", () => {
    const r = rankOffers([
      { id: 1, priceKurus: 2000000n, leadTimeDays: 3, paymentTermDays: 0, ...base },
      { id: 2, priceKurus: 1500000n, leadTimeDays: 1, paymentTermDays: 30, ...base },
      { id: 3, priceKurus: 1800000n, leadTimeDays: 2, paymentTermDays: 15, ...base, includesFuel: false },
    ]);
    expect(r[0].id).toBe(2);
    expect(r[0].reasons).toContain("En düşük fiyat");
    expect(r.find((x) => x.id === 3)!.reasons).toContain("Dikkat: yakıt dahil değil");
  });
  it("boş liste", () => expect(rankOffers([])).toEqual([]));
});

describe("anormal fiyat", () => {
  it("3'ten az teklifte karar vermez", () => expect(detectPriceAnomalies([1n, 2n]).enoughData).toBe(false));
  it("aşırı düşük/yüksek teklifi işaretler", () => {
    const { flags } = detectPriceAnomalies([100000n, 105000n, 98000n, 102000n, 400000n, 20000n]);
    expect(flags[4]).toBe("cok_yuksek"); expect(flags[5]).toBe("cok_dusuk"); expect(flags[0]).toBeNull();
  });
});

describe("durum makinesi", () => {
  it("geçerli/geçersiz geçişler", () => {
    expect(canTransition("acik", "teklif_kabul")).toBe(true);
    expect(canTransition("tamamlandi", "acik")).toBe(false);
    expect(canTransition("iptal", "acik")).toBe(false);
  });
});
