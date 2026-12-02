import type { ParsedRequest, RequestParser, RequestType } from "./types";

const CATS: [RegExp, string][] = [
  [/mini\s*(ekskavat|kaz[ıi]c[ıi])/i, "mini_ekskavator"],
  [/lastikli\s*ekskavat/i, "lastikli_ekskavator"],
  [/(ekskavat|paletli|kaz[ıi]c[ıi]|ponton)/i, "ekskavator"],
  [/(beko|jcb|kazıcı yükleyici|kaz[ıi]c[ıi]\s*y[üu]kleyici|loder)/i, "beko_loder"],
  [/(lowbed|low-bed|l[oa]vbet|t[ıi]r ile ta[şs])/i, "lowbed"],
  [/(damperli|kamyon|hafriyat kamyonu)/i, "kamyon"],
  [/(vin[çc])/i, "mobil_vinc"],
  [/(sepetli|platform|manlift)/i, "sepetli_platform"],
  [/(dozer)/i, "dozer"], [/(greyder)/i, "greyder"], [/(silindir)/i, "silindir"],
  [/(k[ıi]r[ıi]c[ıi])/i, "kirici"], [/(forklift)/i, "forklift"], [/(y[üu]kleyici|loader)/i, "yukleyici"],
  [/(su tanker|arazöz)/i, "su_tankeri"],
];
const PLACES = ["Didim","Altınkum","Akbük","Mavişehir","Yeşilkent","Efeler","Hisar","Çamlık","Cumhuriyet","Fevzipaşa","Yenihisar","Balat","Akyeniköy","Söke","Bodrum","Milas","Kuşadası","Aydın","İzmir"];

function num(s: string): number { return Number(s.replace(",", ".")); }

export const ruleParser: RequestParser = {
  name: "kural_tabanli",
  async parse(text: string): Promise<ParsedRequest> {
    const t = text.toLocaleLowerCase("tr-TR");
    let categorySlug: string | null = null;
    for (const [re, slug] of CATS) if (re.test(t)) { categorySlug = slug; break; }

    const m3 = t.match(/(\d+(?:[.,]\d+)?)\s*(m3|m³|metreküp|metre küp|kübik)/);
    const volumeM3 = m3 ? num(m3[1]) : null;
    let type: RequestType | null = null;
    if (/(hafriyat|kaz[ıi]|temel kaz|toprak al|moloz)/.test(t) || volumeM3) type = "hafriyat";
    if (/(nakliye|ta[şs][ıi]ma|ta[şs][ıi]n|lowbed|sevk)/.test(t) && !volumeM3) type = "nakliye";
    if (!type && (categorySlug || /(kirala|kiral[ıi]k)/.test(t))) type = "kiralama";

    let durationDays: number | null = null;
    const d = t.match(/(\d+)\s*(g[üu]n|gün)/); const w = t.match(/(\d+)\s*hafta/); const h = t.match(/(\d+)\s*saat/);
    if (d) durationDays = Number(d[1]); else if (w) durationDays = Number(w[1]) * 7;
    else if (h) durationDays = Math.max(1, Math.ceil(Number(h[1]) / 8));
    else if (/yar[ıi]m g[üu]n|bir g[üu]n|1 g[üu]n|günlük/.test(t)) durationDays = 1;

    let withOperator: boolean | null = null;
    if (/operat[öo]rs[üu]z|kuru kiralama/.test(t)) withOperator = false;
    else if (/operat[öo]r/.test(t)) withOperator = true;

    const place = PLACES.find((p) => t.includes(p.toLocaleLowerCase("tr-TR"))) ?? null;
    const startHint = (t.match(/(yar[ıi]n|bug[üu]n|haftaya|pazartesi|sal[ıi]|çarşamba|carsamba|perşembe|persembe|cuma|cumartesi|pazar|\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?)/) || [null])[0];

    const missing: string[] = []; const questions: string[] = [];
    if (!type) { missing.push("type"); questions.push("Makine kiralama mı, hafriyat mı, nakliye mi istiyorsunuz?"); }
    if (!categorySlug && type !== "hafriyat") { missing.push("category"); questions.push("Hangi makine gerekli? (ör. ekskavatör, beko loder, kamyon)"); }
    if (!place) { missing.push("location"); questions.push("İş hangi mahallede / adreste?"); }
    if (!startHint) { missing.push("start"); questions.push("Hangi tarihte başlamalı?"); }
    if (type === "hafriyat" && !volumeM3) { missing.push("volume"); questions.push("Yaklaşık kaç m³ hafriyat var? Döküm sahası belli mi?"); }
    if (type !== "hafriyat" && !durationDays) { missing.push("duration"); questions.push("Kaç gün / saat çalışacak?"); }
    if (withOperator === null && type === "kiralama") { missing.push("operator"); questions.push("Operatörlü mü olsun?"); }

    const filled = [type, categorySlug, place, startHint, durationDays ?? volumeM3].filter(Boolean).length;
    return { type, categorySlug, durationDays, volumeM3, withOperator, locationText: place, startHint,
      missing, questions, confidence: Math.round((filled / 5) * 100) / 100, provider: "kural_tabanli" };
  },
};
