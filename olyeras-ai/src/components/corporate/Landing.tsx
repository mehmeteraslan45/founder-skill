import Link from "next/link";
import { DICT, CONTACT_EMAIL, type Locale } from "@/i18n/dict";
import { Reveal } from "../Reveal";
import { PlatformIcon } from "./PlatformIcon";

const badge = { pilot: "bg-signal text-white", building: "bg-electric/15 text-electric ring-1 ring-electric/40", roadmap: "bg-white/5 text-mist ring-1 ring-white/15" } as const;

export function Landing({ locale }: { locale: Locale }) {
  const t = DICT[locale];
  return (
    <div className="bg-night text-white">
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="anim-glow absolute -top-40 left-1/2 -z-10 size-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(29,91,255,.45),transparent_62%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-electric">{t.hero.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              {t.hero.title[0]}<br />{t.hero.title[1]} <span className="bg-gradient-to-r from-electric to-glow bg-clip-text text-transparent">{t.hero.title[2]}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-mist">{t.hero.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/kiralama" className="btn px-5 py-3">{t.hero.primary}</Link>
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center rounded-lg px-5 py-3 font-semibold ring-1 ring-white/20 transition hover:bg-white/5">{t.hero.secondary}</a>
            </div>
            <p className="mt-5 text-sm text-mist">{t.hero.note}</p>
            <p className="mt-8 text-xl font-semibold tracking-tight text-white/90">“{t.slogan}”</p>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* PLATFORMLAR */}
      <section id="platformlar" className="border-t border-white/10 bg-ink/60">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.platformsTitle}</h2><p className="mt-3 max-w-2xl text-mist">{t.platformsLead}</p></Reveal>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.platforms.map((p, i) => (
              <Reveal as="li" key={p.key} delay={(i % 4) * 70} className="group relative flex flex-col rounded-2xl border border-white/10 bg-white/[.03] p-5 transition hover:border-electric/50 hover:bg-white/[.06]">
                <div className="flex items-start justify-between gap-2"><PlatformIcon k={p.key} /><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge[p.status]}`}>{t.status[p.status]}</span></div>
                <h3 className="mt-4 font-semibold leading-snug">{p.href ? <Link href={p.href} className="after:absolute after:inset-0 group-hover:text-electric">{p.title}</Link> : p.title}</h3>
                <p className="mt-2 text-sm text-mist">{p.text}</p>
              </Reveal>))}
          </ul>
        </div>
      </section>

      {/* NASIL ÇALIŞIR */}
      <section id="nasil" className="mx-auto max-w-6xl px-4 py-20">
        <Reveal><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.howTitle}</h2></Reveal>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {t.how.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 90} className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[.05] to-transparent p-6">
              <span className="text-5xl font-bold text-electric/30">0{i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{s.t}</h3><p className="mt-2 text-sm text-mist">{s.d}</p>
            </Reveal>))}
        </ol>
      </section>

      {/* İLKELER */}
      <section id="ilkeler" className="border-y border-white/10 bg-ink/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-[.8fr_1.2fr]">
          <Reveal><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.principlesTitle}</h2></Reveal>
          <ul className="grid gap-4 sm:grid-cols-2">
            {t.principles.map((p, i) => (
              <Reveal as="li" key={p.t} delay={i * 70} className="rounded-2xl border border-white/10 p-5">
                <h3 className="flex items-center gap-2 font-semibold"><span className="size-2 rounded-full bg-electric" aria-hidden="true" />{p.t}</h3><p className="mt-2 text-sm text-mist">{p.d}</p>
              </Reveal>))}
          </ul>
        </div>
      </section>

      {/* CTA / İLETİŞİM */}
      <section id="iletisim" className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,rgba(29,91,255,.35),transparent_60%)]" />
        <Reveal className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.cta.title}</h2>
          <p className="mt-4 text-mist">{t.cta.text}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/kayit" className="btn px-5 py-3">{t.cta.register}</Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center rounded-lg px-5 py-3 font-semibold ring-1 ring-white/20 hover:bg-white/5">{t.cta.mail}: {CONTACT_EMAIL}</a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

/** Soyut ürün görseli: talep → yapılandırma → teklif. Gerçek veri iddiası yok (örnek etiketli). */
function HeroVisual() {
  return (
    <div className="anim-float relative mx-auto w-full max-w-md" aria-hidden="true">
      <div className="rounded-2xl border border-white/10 bg-ink/80 p-5 shadow-2xl shadow-signal/20 backdrop-blur">
        <div className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-white/20" /><span className="size-2.5 rounded-full bg-white/20" /><span className="size-2.5 rounded-full bg-white/20" /><span className="ml-2 text-[11px] text-mist">örnek / sample</span></div>
        <div className="mt-4 rounded-lg bg-white/5 p-3 text-sm text-white/90">“Yarın Altınkum'da 3 gün operatörlü mini ekskavatör lazım”</div>
        <svg viewBox="0 0 300 40" className="my-2 h-8 w-full"><path className="anim-dash" d="M10 20 C 80 0, 120 40, 150 20 S 230 0, 290 20" stroke="#4d8dff" strokeWidth="2" fill="none" /></svg>
        <dl className="grid grid-cols-2 gap-2 text-xs">
          {[["Tür", "Kiralama"], ["Makine", "Mini ekskavatör"], ["Süre", "3 gün"], ["Konum", "Altınkum"]].map(([k, v]) => (
            <div key={k} className="rounded-md border border-white/10 px-2.5 py-2"><dt className="text-mist">{k}</dt><dd className="font-semibold text-white">{v}</dd></div>))}
        </dl>
        <div className="mt-3 space-y-2">
          {[["Tedarikçi A", "En uygun · yakıt dahil"], ["Tedarikçi B", "Uzun vade"]].map(([a, b], i) => (
            <div key={a} className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs ${i === 0 ? "bg-signal/20 ring-1 ring-electric/60" : "bg-white/5"}`}><span className="font-semibold">{a}</span><span className="text-mist">{b}</span></div>))}
        </div>
      </div>
    </div>
  );
}
