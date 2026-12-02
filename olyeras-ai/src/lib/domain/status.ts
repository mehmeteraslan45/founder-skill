export type RequestStatus = "taslak" | "acik" | "teklif_toplaniyor" | "teklif_kabul" | "is_basladi" | "tamamlandi" | "iptal" | "uyusmazlik";

const T: Record<RequestStatus, RequestStatus[]> = {
  taslak: ["acik", "iptal"],
  acik: ["teklif_toplaniyor", "teklif_kabul", "iptal"],
  teklif_toplaniyor: ["teklif_kabul", "iptal"],
  teklif_kabul: ["is_basladi", "iptal", "uyusmazlik"],
  is_basladi: ["tamamlandi", "uyusmazlik"],
  tamamlandi: ["uyusmazlik"],
  uyusmazlik: ["is_basladi", "tamamlandi", "iptal"],
  iptal: [],
};

export function canTransition(from: RequestStatus, to: RequestStatus): boolean {
  return T[from]?.includes(to) ?? false;
}
export function assertTransition(from: RequestStatus, to: RequestStatus) {
  if (!canTransition(from, to)) throw new Error(`Geçersiz durum geçişi: ${from} -> ${to}`);
}
export const STATUS_LABEL: Record<RequestStatus, string> = {
  taslak: "Taslak", acik: "Açık", teklif_toplaniyor: "Teklif toplanıyor", teklif_kabul: "Teklif kabul edildi",
  is_basladi: "İş başladı", tamamlandi: "Tamamlandı", iptal: "İptal", uyusmazlik: "Uyuşmazlık",
};
