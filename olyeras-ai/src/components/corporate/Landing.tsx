import Link from "next/link";
import { DICT, CONTACT_EMAIL, ROUTES, projectPath, type Locale } from "@/i18n/dict";
import { PROJECTS, SECTORS } from "@/content/projects";
import { Reveal } from "../Reveal";
import { PlatformIcon } from "./PlatformIcon";
import { StatusBadge, Section, card } from "./ui";

export function Landing({ locale }: { locale: Locale }) {
  const t = DICT[locale]; const R = ROUTES[locale]; const first = PROJECTS[0];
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
              <Link href={R.projects} className="btn px-5 py-3">{t.hero.primary}</Link>
              <Link href={R.contact} className="inline-flex items-center rounded-lg px-5 py-3 font-semibold ring-1 ring-white/20 transition hover:bg-white/5">{t.hero.secondary}</Link>
            </div>
            <p className="mt-5 text-sm text-mist">{t.hero.note}</p>
            <p className="mt-8 text-lg font-semibold tracking-tight text-white/90 sm:text-xl">{t.slogan}</p>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* TEKNOLOJİLER (özet) */}
      <Section id="teknolojiler" title={t.home.techTitle} lead={t.home.techLead} tinted>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.techPage.items.slice(0, 6).map((it, i) => (
            <Reveal as="li" key={it.key} delay={(i % 3) * 70} className={card}>
              <div className="flex items-start justify-between gap-2"><PlatformIcon k={it.key} /><StatusBadge locale={locale} status={it.status} /></div>
              <h3 className="mt-4 font-semibold">{it.title}</h3>
            </Reveal>))}
        </ul>
        <Link href={R.tech} className="mt-6 inline-block font-semibold text-electric hover:underline">{t.home.techMore} →</Link>
      </Section>

      {/* PROJELER */}
      <Section id="projeler" title={t.home.projectsTitle} lead={t.home.projectsLead}>
        <Reveal className="relative overflow-hidden rounded-2xl border border-electric/40 bg-gradient-to-br from-signal/20 via-ink to-night p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-wider text-electric">{t.home.firstProject}</span><StatusBadge locale={locale} status={first.status} /></div>
          <h3 className="mt-3 text-2xl font-bold">{first.title[locale]}</h3>
          <p className="mt-2 max-w-2xl text-mist">{first.summary[locale]}</p>
          {first.region && <p className="mt-2 text-sm text-mist">{first.region[locale]}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={projectPath(locale, first.slug[locale])} className="btn">{t.projectsPage.open}</Link>
            {first.appHref && <Link href={first.appHref} className="inline-flex items-center rounded-lg px-4 py-2.5 font-semibold ring-1 ring-white/20 hover:bg-white/5">{t.projectsPage.app}</Link>}
          </div>
        </Reveal>
        <h3 className="mt-12 text-xl font-semibold">{t.home.sectorsTitle}</h3>
        <p className="mt-1 text-sm text-mist">{t.home.sectorsNote}</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SECTORS.map((s, i) => (
            <Reveal as="li" key={s.key} delay={i * 60} className="rounded-xl border border-dashed border-white/20 p-4">
              <PlatformIcon k={s.key} /><p className="mt-3 font-semibold">{s.title[locale]}</p><p className="mt-1 text-xs text-mist">{t.status.exploring}</p>
            </Reveal>))}
        </ul>
        <Link href={R.projects} className="mt-6 inline-block font-semibold text-electric hover:underline">{t.home.projectsMore} →</Link>
      </Section>

      {/* DEĞERLER = SLOGAN */}
      <Section id="degerler" title={t.home.valuesTitle} tinted>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.values.map((v, i) => (
            <Reveal as="li" key={v.t} delay={i * 80} className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[.05] to-transparent p-6">
              <span className="text-5xl font-bold text-electric/30">0{i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{v.t}</h3><p className="mt-2 text-sm text-mist">{v.d}</p>
            </Reveal>))}
        </ol>
      </Section>

      <ContactCta locale={locale} />
    </div>
  );
}

export function ContactCta({ locale }: { locale: Locale }) {
  const t = DICT[locale];
  return (
    <section id="iletisim" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,rgba(29,91,255,.35),transparent_60%)]" />
      <Reveal className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.cta.title}</h2>
        <p className="mt-4 text-mist">{t.cta.text}</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="btn mt-8 px-5 py-3">{t.cta.mail}: {CONTACT_EMAIL}</a>
      </Reveal>
    </section>
  );
}

/** Soyut ürün görseli (örnek etiketli; gerçek veri iddiası yok). */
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
