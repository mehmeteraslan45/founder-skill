import { describe, it, expect } from "vitest";
import { parseRequest, redact } from "@/lib/ai";
import type { RequestParser } from "@/lib/ai/types";

describe("talep analizi (kural tabanlı)", () => {
  it("kiralama talebini yapılandırır", async () => {
    const { result } = await parseRequest("Yarın Altınkum'da 3 gün operatörlü mini ekskavatör lazım");
    expect(result.type).toBe("kiralama"); expect(result.categorySlug).toBe("mini_ekskavator");
    expect(result.durationDays).toBe(3); expect(result.withOperator).toBe(true);
    expect(result.locationText).toBe("Altınkum"); expect(result.missing).toEqual([]);
  });
  it("hafriyat hacmini çıkarır, eksikleri sorar", async () => {
    const { result } = await parseRequest("Temel kazısı var yaklaşık 450 m3 hafriyat");
    expect(result.type).toBe("hafriyat"); expect(result.volumeM3).toBe(450);
    expect(result.missing).toContain("location"); expect(result.questions.length).toBeGreaterThan(0);
  });
  it("fiyat/müsaitlik üretmez", async () => {
    const { result } = await parseRequest("ekskavatör kaç para, müsait mi?");
    expect(Object.keys(result)).not.toContain("price"); expect(Object.keys(result)).not.toContain("available");
  });
  it("harici YZ hata verirse kural tabanlıya düşer", async () => {
    const broken: RequestParser = { name: "x", parse: async () => { throw new Error("servis kapalı"); } };
    const r = await parseRequest("Didim 2 gün beko loder", { external: broken });
    expect(r.result.provider).toBe("kural_tabanli"); expect(r.error).toMatch(/servis kapalı/);
    expect(r.result.categorySlug).toBe("beko_loder");
  });
  it("kişisel veriyi maskeler", () => {
    const s = redact("Ahmet 0532 123 45 67 ahmet@ornek.com TCKN 12345678901");
    expect(s).not.toMatch(/0532|ahmet@|12345678901/);
  });
});
