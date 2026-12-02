import { describe, it, expect } from "vitest";
import { base32Encode, hotp, verifyTotp, encryptSecret, decryptSecret } from "@/lib/security/totp";
import { sniffImage } from "@/lib/uploads";
import { filtersFromPath } from "@/lib/catalogQuery";

describe("TOTP (RFC 6238 / 4226 test vektörleri)", () => {
  const secret = base32Encode(Buffer.from("12345678901234567890"));
  it("base32", () => expect(secret).toBe("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"));
  it("HOTP sayaç 0-1 (RFC 4226)", () => { expect(hotp(secret, 0)).toBe("755224"); expect(hotp(secret, 1)).toBe("287082"); });
  it("TOTP T=59s -> 287082 (RFC 6238, 6 hane)", () => expect(verifyTotp(secret, "287082", 59_000)).toBe(1));
  it("±1 adım tolerans, daha fazlası red", () => {
    expect(verifyTotp(secret, hotp(secret, 100), 101 * 30_000)).toBe(100);
    expect(verifyTotp(secret, hotp(secret, 100), 103 * 30_000)).toBeNull();
    expect(verifyTotp(secret, "12345", 0)).toBeNull();
  });
  it("secret şifreleme: gidiş-dönüş, kurcalanırsa hata", () => {
    const e = encryptSecret(secret);
    expect(e).not.toContain(secret); expect(decryptSecret(e)).toBe(secret);
    const parts = e.split("."); parts[3] = Buffer.from("x" + parts[3]).toString("base64");
    expect(() => decryptSecret(parts.join("."))).toThrow();
  });
});

describe("yükleme güvenliği", () => {
  it("türü ilk baytlardan tespit eder; uzantı değiştirilmiş dosyayı reddeder", () => {
    expect(sniffImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0]))?.mime).toBe("image/jpeg");
    expect(sniffImage(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))?.mime).toBe("image/png");
    expect(sniffImage(Buffer.from("RIFF0000WEBPVP8 "))?.mime).toBe("image/webp");
    expect(sniffImage(Buffer.from("<svg onload=alert(1)>"))).toBeNull();
    expect(sniffImage(Buffer.from("%PDF-1.7"))).toBeNull();
  });
});

describe("kayıtlı arama yolu", () => {
  it("yalnız katalog yolları kabul edilir", () => {
    expect(filtersFromPath("/makineler/kategori/kamyon?district=Didim&operator=1")).toMatchObject({ category: "kamyon", district: "Didim", withOperator: true });
    expect(filtersFromPath("/admin")).toBeNull();
    expect(filtersFromPath("https://kotu.example/makineler")).toMatchObject({}); // origin yok sayılır, yalnız yol
    expect(filtersFromPath("/makineler/../admin")).toBeNull();
  });
});
