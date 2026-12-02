// Özgün teknoloji işareti: kazıcı kolunu ve veri bağlantısını çağrıştıran üç düğümlü kırık çizgi.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap font-bold tracking-tight ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0b1f33" />
        <path d="M7 23 L14 11 L21 17 L26 9" stroke="#f5a524" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="11" r="2.2" fill="#fff" /><circle cx="21" cy="17" r="2.2" fill="#fff" />
      </svg>
      <span>OLYERAS <span className="text-signal">AI</span></span>
    </span>
  );
}
