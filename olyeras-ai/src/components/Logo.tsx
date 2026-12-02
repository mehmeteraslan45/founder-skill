// OLYERAS AI işareti v2: üç düğümlü yükselen hat (veri akışı + kazıcı kolu), elektrik mavisi.
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs><linearGradient id="oai-g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#1d5bff" /><stop offset="1" stopColor="#60a5fa" /></linearGradient></defs>
      <rect width="32" height="32" rx="8" fill="#0a1730" />
      <path d="M7 23 L14 11 L21 17 L26 9" stroke="url(#oai-g)" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="11" r="2.2" fill="#fff" /><circle cx="21" cy="17" r="2.2" fill="#fff" /><circle cx="26" cy="9" r="1.6" fill="#60a5fa" />
    </svg>
  );
}
export function Logo({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap font-bold tracking-tight ${className}`}>
      <LogoMark />
      <span className={dark ? "text-white" : "text-ink"}>OLYERAS <span className={dark ? "text-electric" : "text-signal"}>AI</span></span>
    </span>
  );
}
