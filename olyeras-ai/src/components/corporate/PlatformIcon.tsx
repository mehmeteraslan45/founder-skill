const P: Record<string, string> = {
  rent: "M3 19h12M5 19v-3h8v3M9 16V9l6-4 4 6-3 2",
  operator: "M12 12a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM5 20c1-3.5 4-5 7-5s6 1.5 7 5",
  quotes: "M4 6h10M4 12h16M4 18h7M17 4l3 3-3 3",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  materials: "M3 8l9-5 9 5-9 5-9-5zM3 8v8l9 5 9-5V8",
  procurement: "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6",
  crew: "M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c.8-3 3.2-4.5 6-4.5S13.2 17 14 20M14 15.6c.6-.1 1.3-.1 2-.1 2.8 0 5.2 1.5 6 4.5",
  voice: "M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zM5 11a7 7 0 0014 0M12 18v3",
};
export function PlatformIcon({ k }: { k: string }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-signal/10 text-electric ring-1 ring-electric/30" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={P[k] ?? P.rent} /></svg>
    </span>
  );
}
