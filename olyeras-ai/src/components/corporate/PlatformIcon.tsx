const P: Record<string, string> = {
  rent: "M3 19h12M5 19v-3h8v3M9 16V9l6-4 4 6-3 2",
  operator: "M12 12a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM5 20c1-3.5 4-5 7-5s6 1.5 7 5",
  quotes: "M4 6h10M4 12h16M4 18h7M17 4l3 3-3 3",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  materials: "M3 8l9-5 9 5-9 5-9-5zM3 8v8l9 5 9-5V8",
  procurement: "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6",
  crew: "M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c.8-3 3.2-4.5 6-4.5S13.2 17 14 20M14 15.6c.6-.1 1.3-.1 2-.1 2.8 0 5.2 1.5 6 4.5",
  voice: "M12 15a3 3 0 003-3V6a3 3 0 10-6 0v6a3 3 0 003 3zM5 11a7 7 0 0014 0M12 18v3",
  nlu: "M4 5h16v10H9l-5 4V5zM8 9h8M8 12h5",
  decision: "M12 3v18M5 8l7-5 7 5M5 8l-2 6h4L5 8zM19 8l-2 6h4l-2-6z",
  secure: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM9 12l2 2 4-4",
  agnostic: "M7 7h4v4H7zM13 13h4v4h-4zM11 9h4a2 2 0 012 2v2M13 15H9a2 2 0 01-2-2v-2",
  vision: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  agri: "M12 21V10M12 10c0-4 3-6 7-6 0 4-3 6-7 6zM12 13c0-3-2.5-5-6-5 0 3.5 2.5 5 6 5z",
  hospitality: "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6",
  industry: "M3 21V11l6 3V11l6 3V7l6 3v11H3z",
  logistics: "M2 15V7h12v8M14 10h4l4 4v1h-8M6 18a2 2 0 100-.01M18 18a2 2 0 100-.01",
  energy: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  construction: "M3 19h12M5 19v-3h8v3M9 16V9l6-4 4 6-3 2",
};
export function PlatformIcon({ k }: { k: string }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-signal/10 text-electric ring-1 ring-electric/30" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={P[k] ?? P.rent} /></svg>
    </span>
  );
}
