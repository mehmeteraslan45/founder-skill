// Tek tip 2px çizgi piktogramlar (kurumsal kimlik: BRAND_RESEARCH §4)
const PATHS: Record<string, string> = {
  ekskavator: "M3 19h12M5 19v-3h8v3M9 16V9l6-4 4 6-3 2",
  mini_ekskavator: "M4 19h9M5 19v-2.5h6V19M8 16.5V11l4-3 3 4-2 1.5",
  lastikli_ekskavator: "M3 17h12M5 20a1.5 1.5 0 100-.01M13 20a1.5 1.5 0 100-.01M9 17V10l6-4 4 6-3 2",
  beko_loder: "M3 16h10v-5H8l-2 5M15 13l4-2 2 4M6 20a2 2 0 100-.01M14 20a2 2 0 100-.01",
  yukleyici: "M3 15h11V9H8L6 15M14 12h3l3 5h-4M6 19a2 2 0 100-.01M13 19a2 2 0 100-.01",
  kamyon: "M2 15V8h11v7M13 11h4l3 3v1h-7M6 18a2 2 0 100-.01M17 18a2 2 0 100-.01",
  lowbed: "M2 15h20M4 15V9h5v6M12 13h8M6 18a1.5 1.5 0 100-.01M15 18a1.5 1.5 0 100-.01M19 18a1.5 1.5 0 100-.01",
  mobil_vinc: "M3 18h10v-4H3zM8 14l9-10M17 4v8M6 21a1.5 1.5 0 100-.01M11 21a1.5 1.5 0 100-.01",
  sepetli_platform: "M5 19h12M7 19v-3h8v3M11 16l4-9M13 4h5v3h-5z",
  dozer: "M5 17h12v-5H9l-2 5M3 13v6M7 20h10",
};
export function CategoryIcon({ slug, size = 40 }: { slug: string; size?: number }) {
  const d = PATHS[slug] ?? "M4 18h16M6 18v-6h12v6M9 12V7h6v5";
  return (
    <span className="grid shrink-0 place-items-center rounded-lg bg-ink text-signal" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
    </span>
  );
}
