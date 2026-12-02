// Fotoğraf depolama: yerel disk (UPLOAD_DIR). Canlıda nesne deposuna taşınabilir; arayüz aynı kalır.
import { createHash } from "node:crypto";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import path from "node:path";
import { stripMetadata } from "./imageMeta";

export const MAX_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTOS = 8;
const DIR = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "var", "uploads"));

/** Dosya türü uzantıya/başlığa değil, ilk baytlara (magic bytes) göre belirlenir. */
export function sniffImage(b: Buffer): { mime: "image/jpeg" | "image/png" | "image/webp"; ext: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (b.length > 12 && b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}
export async function storeImage(input: Buffer) {
  let b = input;
  if (b.length === 0 || b.length > MAX_BYTES) throw new Error("Fotoğraf en fazla 5 MB olmalı");
  const t = sniffImage(b); if (!t) throw new Error("Yalnız JPEG, PNG veya WEBP yüklenebilir");
  try { b = stripMetadata(b, t.mime); } catch { throw new Error("Görüntü dosyası okunamadı (bozuk olabilir)"); } // konum/cihaz meta verisi silinir
  const key = `${createHash("sha256").update(b).digest("hex")}.${t.ext}`;
  await mkdir(DIR(), { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ DIR(), key), b, { flag: "w" });
  return { key, mime: t.mime, bytes: b.length };
}
const KEY_RE = /^[a-f0-9]{64}\.(jpg|png|webp)$/;
export async function readImage(key: string) { if (!KEY_RE.test(key)) return null; try { return await readFile(path.join(/* turbopackIgnore: true */ DIR(), key)); } catch { return null; } }
export async function removeImage(key: string) { if (KEY_RE.test(key)) await unlink(path.join(/* turbopackIgnore: true */ DIR(), key)).catch(() => {}); }
