import { scryptSync, randomBytes, timingSafeEqual, createHash } from "node:crypto";

export function hashPassword(pw: string): string {
  if (pw.length < 10) throw new Error("Şifre en az 10 karakter olmalı");
  const salt = randomBytes(16);
  const h = scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("hex")}$${h.toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [alg, saltHex, hashHex] = stored.split("$");
  if (alg !== "scrypt") return false;
  const h = scryptSync(pw, Buffer.from(saltHex, "hex"), 64, { N: 16384, r: 8, p: 1 });
  const ref = Buffer.from(hashHex, "hex");
  return ref.length === h.length && timingSafeEqual(ref, h);
}
export function newSessionToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: sha256(token) };
}
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const SESSION_COOKIE = "oai_session";
export const SESSION_DAYS = 14;
