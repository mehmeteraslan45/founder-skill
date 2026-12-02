import { describe, it, expect } from "vitest";
import { stripJpeg, stripPng, stripWebp } from "@/lib/imageMeta";

const seg = (m: number, payload: string) => { const p = Buffer.from(payload); const h = Buffer.from([0xff, m, 0, 0]); h.writeUInt16BE(p.length + 2, 2); return Buffer.concat([h, p]); };
const crc0 = Buffer.alloc(4);
const pngChunk = (type: string, data: string) => { const d = Buffer.from(data); const l = Buffer.alloc(4); l.writeUInt32BE(d.length); return Buffer.concat([l, Buffer.from(type, "latin1"), d, crc0]); };
const riff = (chunks: Buffer[]) => { const body = Buffer.concat([Buffer.from("WEBP"), ...chunks]); const h = Buffer.from("RIFF0000"); h.writeUInt32LE(body.length, 4); return Buffer.concat([h, body]); };
const wchunk = (type: string, data: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32LE(data.length); return Buffer.concat([Buffer.from(type, "latin1"), l, data, data.length % 2 ? Buffer.from([0]) : Buffer.alloc(0)]); };

describe("görüntü meta verisi temizliği (KVKK: GPS)", () => {
  it("JPEG: EXIF (GPS) ve yorum silinir, görüntü segmentleri ve tarama verisi korunur", () => {
    const sos = Buffer.from([0xff, 0xda, 0x00, 0x04, 0x01, 0x02, 0xaa, 0xbb, 0xff, 0xd9]);
    const img = Buffer.concat([Buffer.from([0xff, 0xd8]), seg(0xe0, "JFIF\0"), seg(0xe1, "Exif\0\0GPSLatitude=37.37"), seg(0xfe, "Canon"), seg(0xdb, "QT"), sos]);
    const out = stripJpeg(img);
    expect(out.toString("latin1")).not.toMatch(/GPS|Exif|Canon/);
    expect(out.toString("latin1")).toContain("JFIF"); expect(out.toString("latin1")).toContain("QT");
    expect(out.subarray(-sos.length).equals(sos)).toBe(true);
    expect(() => stripJpeg(Buffer.from([0xff, 0xd8, 0x12]))).toThrow();
  });
  it("PNG: eXIf/tEXt silinir, IHDR/IDAT/IEND kalır", () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), pngChunk("IHDR", "hdr"), pngChunk("eXIf", "GPS"), pngChunk("tEXt", "Author\0Ali"), pngChunk("IDAT", "pix"), pngChunk("IEND", "")]);
    const out = stripPng(png).toString("latin1");
    expect(out).not.toMatch(/eXIf|GPS|Author/); expect(out).toMatch(/IHDR[\s\S]*IDAT[\s\S]*IEND/);
  });
  it("WEBP: EXIF/XMP silinir, VP8X bayrakları ve RIFF boyutu düzeltilir", () => {
    const vp8x = Buffer.alloc(10); vp8x[0] = 0x08 | 0x04 | 0x10;
    const w = riff([wchunk("VP8X", vp8x), wchunk("VP8 ", Buffer.from("pixels")), wchunk("EXIF", Buffer.from("GPS 37.3")), wchunk("XMP ", Buffer.from("<x/>"))]);
    const out = stripWebp(w);
    expect(out.toString("latin1")).not.toMatch(/EXIF|GPS|XMP/);
    expect(out.readUInt32LE(4)).toBe(out.length - 8);
    expect(out[12 + 8] & 0x0c).toBe(0); expect(out[12 + 8] & 0x10).toBe(0x10);   // yalnız EXIF/XMP bayrakları kapandı
  });
});
