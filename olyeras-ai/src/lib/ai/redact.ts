// YZ'ye/loga gitmeden önce kişisel veriyi maskele (KVKK veri minimizasyonu).
export function redact(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[e-posta]")
    .replace(/(\+?90[\s-]?)?0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g, "[telefon]")
    .replace(/\b\d{11}\b/g, "[tckn]")
    .replace(/\bTR\d{2}[\d\s]{20,30}\b/gi, "[iban]");
}
