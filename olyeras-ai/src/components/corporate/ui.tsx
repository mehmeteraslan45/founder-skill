import { DICT, type Locale, type StatusKey } from "@/i18n/dict";
import { Reveal } from "../Reveal";

const BADGE: Record<StatusKey, string> = {
  pilot: "bg-signal text-white",
  building: "bg-electric/15 text-electric ring-1 ring-electric/40",
  roadmap: "bg-white/5 text-mist ring-1 ring-white/15",
  exploring: "border border-dashed border-white/30 text-mist",
};
export function StatusBadge({ locale, status }: { locale: Locale; status: StatusKey }) {
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${BADGE[status]}`}>{DICT[locale].status[status]}</span>;
}
export function PageHero({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead: string }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/10">
      <div className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)]" />
      <div className="absolute -top-48 left-1/2 -z-10 size-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(29,91,255,.35),transparent_62%)]" />
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:pt-20">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.18em] text-electric">{eyebrow}</p>}
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-mist">{lead}</p>
      </div>
    </section>
  );
}
export function Section({ id, title, lead, children, tinted = false }: { id?: string; title?: string; lead?: string; children: React.ReactNode; tinted?: boolean }) {
  return (
    <section id={id} className={tinted ? "border-y border-white/10 bg-ink/60" : ""}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        {title && <Reveal><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>{lead && <p className="mt-3 max-w-2xl text-mist">{lead}</p>}</Reveal>}
        <div className={title ? "mt-10" : ""}>{children}</div>
      </div>
    </section>
  );
}
export const card = "rounded-2xl border border-white/10 bg-white/[.03] p-5 transition hover:border-electric/50 hover:bg-white/[.06]";
