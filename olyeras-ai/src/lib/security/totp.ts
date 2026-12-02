// RFC 6238 TOTP (SHA-1, 30 sn, 6 hane) + secret için AES-256-GCM. Harici kütüphane yok.
import { createHmac, randomBytes, createCipheriv, createDecipheriv, createHash, timingSafeEqual } from "node:crypto";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32Encode(buf: Buffer): string {
  let bits = 0, val = 0, out = "";
  for (const b of buf) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export function base32Decode(s: string): Buffer {
  const clean = s.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0, val = 0; const out: number[] = [];
  for (const ch of clean) { val = (val << 5) | B32.indexOf(ch); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}
export function newTotpSecret(): string { return base32Encode(randomBytes(20)); }

export function hotp(secretB32: string, counter: number): string {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", base32Decode(secretB32)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const code = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(code % 1_000_000).padStart(6, "0");
}
export const totpStep = (t = Date.now()) => Math.floor(t / 30000);

/** Doğruysa kullanılan adımı döndürür (tekrar oynatma kontrolü için), değilse null. ±1 adım saat kayması toleransı. */
export function verifyTotp(secretB32: string, code: string, t = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const now = totpStep(t);
  for (const s of [now, now - 1, now + 1]) {
    const exp = Buffer.from(hotp(secretB32, s)); const got = Buffer.from(code);
    if (timingSafeEqual(exp, got)) return s;
  }
  return null;
}
export function otpauthUri(secretB32: string, account: string) {
  return `otpauth://totp/${encodeURIComponent("OLYERAS AI:" + account)}?secret=${secretB32}&issuer=${encodeURIComponent("OLYERAS AI")}&digits=6&period=30`;
}

function encKey(): Buffer {
  const k = process.env.APP_ENC_KEY || process.env.SESSION_SECRET;
  if (!k || k.length < 32) {
    if (process.env.APP_ENV === "production") throw new Error("APP_ENC_KEY (>=32 karakter) canlı ortamda zorunlu");
    return createHash("sha256").update("yerel-gelistirme-anahtari-canli-degil").digest();
  }
  return createHash("sha256").update(k).digest();
}
export function encryptSecret(plain: string): string {
  const iv = randomBytes(12); const c = createCipheriv("aes-256-gcm", encKey(), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), ct.toString("base64")].join(".");
}
export function decryptSecret(enc: string): string {
  const [v, iv, tag, ct] = enc.split(".");
  if (v !== "v1") throw new Error("Bilinmeyen şifreleme sürümü");
  const d = createDecipheriv("aes-256-gcm", encKey(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(ct, "base64")), d.final()]).toString("utf8");
}
