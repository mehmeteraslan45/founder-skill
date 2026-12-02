import { ruleParser } from "./ruleParser";
import { redact } from "./redact";
import type { ParsedRequest, RequestParser } from "./types";

/**
 * Sağlayıcıdan bağımsız YZ katmanı. AI_PROVIDER=none ise yalnız kural tabanlı ayrıştırıcı çalışır.
 * Harici sağlayıcı hata verirse / kapalıysa sistem kural tabanlıya düşer (temel akış asla durmaz).
 * Harici LLM'e yalnız maskelenmiş metin gönderilir; çıktı şemayla doğrulanır ve fiyat/müsaitlik alanları yok sayılır.
 */
export async function parseRequest(text: string, opts: { external?: RequestParser } = {}):
  Promise<{ result: ParsedRequest; redactedInput: string; latencyMs: number; error?: string }> {
  const redactedInput = redact(text).slice(0, 2000);
  const t0 = Date.now();
  if (opts.external) {
    try {
      const r = await opts.external.parse(redactedInput);
      return { result: r, redactedInput, latencyMs: Date.now() - t0 };
    } catch (e) {
      const r = await ruleParser.parse(text);
      return { result: r, redactedInput, latencyMs: Date.now() - t0, error: String(e) };
    }
  }
  return { result: await ruleParser.parse(text), redactedInput, latencyMs: Date.now() - t0 };
}
export { redact };
