// Görüntü meta verisi temizliği (KVKK: GPS konumu, cihaz, tarih). Piksel verisine dokunmaz; yeniden sıkıştırma yok.
const JPEG_DROP = new Set([0xe1, 0xe2, 0xed, 0xfe]);            // APP1 (EXIF/XMP), APP2 (ICC/FlashPix ext.), APP13 (IPTC), COM
const PNG_DROP = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);
const WEBP_DROP = new Set(["EXIF", "XMP "]);

export function stripJpeg(b: Buffer): Buffer {
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error("JPEG değil");
  const out: Buffer[] = [b.subarray(0, 2)]; let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) throw new Error("Bozuk JPEG");
    const marker = b[i + 1];
    if (marker === 0xda) { out.push(b.subarray(i)); return Buffer.concat(out); } // SOS: sonrası görüntü verisi
    if (marker >= 0xd0 && marker <= 0xd9) { out.push(b.subarray(i, i + 2)); i += 2; continue; }
    const len = b.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > b.length) throw new Error("Bozuk JPEG");
    if (!JPEG_DROP.has(marker)) out.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  throw new Error("Bozuk JPEG");
}

export function stripPng(b: Buffer): Buffer {
  const out: Buffer[] = [b.subarray(0, 8)]; let i = 8;
  while (i + 12 <= b.length) {
    const len = b.readUInt32BE(i); const type = b.subarray(i + 4, i + 8).toString("latin1");
    const end = i + 12 + len; if (end > b.length) throw new Error("Bozuk PNG");
    if (!PNG_DROP.has(type)) out.push(b.subarray(i, end));
    i = end; if (type === "IEND") return Buffer.concat(out);
  }
  throw new Error("Bozuk PNG");
}

export function stripWebp(b: Buffer): Buffer {
  const chunks: Buffer[] = []; let i = 12;
  while (i + 8 <= b.length) {
    const type = b.subarray(i, i + 4).toString("latin1"); const len = b.readUInt32LE(i + 4);
    const end = i + 8 + len + (len % 2); if (end > b.length) throw new Error("Bozuk WEBP");
    if (!WEBP_DROP.has(type)) {
      const c = Buffer.from(b.subarray(i, end));
      if (type === "VP8X") c[8] &= ~(0x08 | 0x04);                  // EXIF ve XMP bayraklarını kapat
      chunks.push(c);
    }
    i = end;
  }
  const body = Buffer.concat(chunks); const head = Buffer.from(b.subarray(0, 12));
  head.writeUInt32LE(body.length + 4, 4);                           // RIFF boyutu
  return Buffer.concat([head, body]);
}

export function stripMetadata(b: Buffer, mime: string): Buffer {
  if (mime === "image/jpeg") return stripJpeg(b);
  if (mime === "image/png") return stripPng(b);
  if (mime === "image/webp") return stripWebp(b);
  throw new Error("Desteklenmeyen tür");
}
