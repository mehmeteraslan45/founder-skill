export type RequestType = "kiralama" | "hafriyat" | "nakliye";
export interface ParsedRequest {
  type: RequestType | null;
  categorySlug: string | null;
  durationDays: number | null;
  volumeM3: number | null;
  withOperator: boolean | null;
  locationText: string | null;
  startHint: string | null;
  missing: string[];          // müşteriye sorulacak eksik bilgiler
  questions: string[];
  confidence: number;         // 0-1
  provider: string;
  // YZ fiyat, stok veya müsaitlik ÜRETMEZ: bu alanlar bilinçli olarak yok.
}
export interface RequestParser { name: string; parse(text: string): Promise<ParsedRequest> }
