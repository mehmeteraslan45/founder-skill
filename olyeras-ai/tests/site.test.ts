import { describe, it, expect } from "vitest";
import { DICT, ROUTES } from "@/i18n/dict";
import { PROJECTS, SECTORS } from "@/content/projects";
import { counterpart } from "@/components/corporate/LangSwitch";

const VALID = new Set(["pilot", "building", "roadmap", "exploring"]);

describe("kurumsal içerik kuralları", () => {
  it("TR ve EN aynı yapıda (eksik çeviri yok)", () => {
    const shape = (o: unknown): unknown => Array.isArray(o) ? o.map(shape) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o;
    expect(shape(DICT.en)).toEqual(shape(DICT.tr));
  });
  it("durumlar yalnız tanımlı değerler; 'tamamlandı/canlı' yok", () => {
    const all = [...PROJECTS.flatMap((p) => [p.status, ...(p.modules ?? []).map((m) => m.status)]), ...DICT.tr.techPage.items.map((i) => i.status), ...DICT.tr.researchPage.areas.map((a) => a.status)];
    expect(all.every((s) => VALID.has(s))).toBe(true);
    expect(JSON.stringify(DICT)).not.toMatch(/tamamlandı|canlıda|müşterimiz var|\d+\+ (müşteri|firma)|customers served|trusted by \d/i);
  });
  it("sahte istatistik yok: sayfa metinlerinde yüzde veya müşteri sayısı iddiası yok", () => {
    expect(JSON.stringify(DICT)).not.toMatch(/%\s?\d{2,}|\d{2,}\s?%|\d{3,}\s?(firma|kullanıcı|users|companies)/i);
  });
  it("ilk proje inşaat/satınalma ve pilot; sektörler proje değil keşif alanı", () => {
    expect(PROJECTS[0].slug.tr).toBe("insaat-ve-satinalma"); expect(PROJECTS[0].status).toBe("pilot");
    expect(SECTORS.map((s) => s.key)).toEqual(expect.arrayContaining(["agri", "hospitality", "industry", "logistics", "energy"]));
    expect(PROJECTS.some((p) => SECTORS.some((s) => p.sector.tr === s.title.tr))).toBe(false);
  });
  it("proje URL'leri benzersiz", () => {
    for (const l of ["tr", "en"] as const) expect(new Set(PROJECTS.map((p) => p.slug[l])).size).toBe(PROJECTS.length);
  });
  it("dil düğmesi sayfanın karşılığına gider", () => {
    expect(counterpart("/", "tr")).toBe("/en");
    expect(counterpart("/hakkimizda", "tr")).toBe("/en/about");
    expect(counterpart("/en/research", "en")).toBe("/ar-ge");
    expect(counterpart("/projeler/insaat-ve-satinalma", "tr")).toBe("/en/projects/construction-and-procurement");
    expect(counterpart("/bilinmeyen", "tr")).toBe(ROUTES.en.home);
  });
});
