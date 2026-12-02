// Kurumsal alt sayfa gövdeleri (TR/EN ortak). Rotalar yalnız bu bileşenleri çağırır.
import Link from "next/link";
import { notFound } from "next/navigation";
import { DICT, CONTACT_EMAIL, ROUTES, projectPath, type Locale } from "@/i18n/dict";
import { PROJECTS, SECTORS, projectBySlug } from "@/content/projects";
import { Reveal } from "../Reveal";
import { PlatformIcon } from "./PlatformIcon";
import { StatusBadge, PageHero, Section, card } from "./ui";
import { ContactCta } from "./Landing";

export function TechnologiesPage({ locale }: { locale: Locale }) {
  const t = DICT[locale];
  return (<>
    <PageHero eyebrow="OLYERAS AI" title={t.techPage.title} lead={t.techPage.lead} />
    <Section>
      <ul className="grid gap-4 md:grid-cols-2">
        {t.techPage.items.map((it, i) => (
          <Reveal as="li" key={it.key} delay={(i % 2) * 80} className={card}>
            <div className="flex items-start justify-between gap-3"><PlatformIcon k={it.key} /><StatusBadge locale={locale} status={it.status} /></div>
            <h2 className="mt-4 text-lg font-semibold">{it.title}</h2><p className="mt-2 text-sm text-mist">{it.text}</p>
          </Reveal>))}
      </ul>
    </Section>
    <ContactCta locale={locale} />
  </>);
}

export function ProjectsPage({ locale }: { locale: Locale }) {
  const t = DICT[locale];
  return (<>
    <PageHero eyebrow="OLYERAS AI" title={t.projectsPage.title} lead={t.projectsPage.lead} />
    <Section>
      <ul className="grid gap-4">
        {PROJECTS.map((p) => (
          <Reveal as="li" key={p.slug.tr} className="relative rounded-2xl border border-electric/40 bg-gradient-to-br from-signal/15 via-ink to-night p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2"><PlatformIcon k="construction" /><span className="text-sm text-mist">{p.sector[locale]}</span><StatusBadge locale={locale} status={p.status} /></div>
            <h2 className="mt-4 text-2xl font-bold"><Link className="after:absolute after:inset-0 hover:text-electric" href={projectPath(locale, p.slug[locale])}>{p.title[locale]}</Link></h2>
            <p className="mt-2 max-w-3xl text-mist">{p.summary[locale]}</p>{p.region && <p className="mt-2 text-sm text-mist">{p.region[locale]}</p>}
          </Reveal>))}
      </ul>
    </Section>
    <Section title={t.home.sectorsTitle} lead={t.home.sectorsNote} tinted>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTORS.map((s, i) => (
          <Reveal as="li" key={s.key} delay={(i % 3) * 70} className="rounded-2xl border border-dashed border-white/20 p-5">
            <div className="flex items-start justify-between gap-2"><PlatformIcon k={s.key} /><StatusBadge locale={locale} status="exploring" /></div>
            <h3 className="mt-4 font-semibold">{s.title[locale]}</h3><p className="mt-2 text-sm text-mist">{s.text[locale]}</p>
          </Reveal>))}
      </ul>
    </Section>
  </>);
}

export function ProjectDetailPage({ locale, slug }: { locale: Locale; slug: string }) {
  const t = DICT[locale]; const p = projectBySlug(locale, slug); if (!p) notFound();
  return (<>
    <PageHero eyebrow={p.sector[locale]} title={p.title[locale]} lead={p.summary[locale]} />
    <Section>
      <div className="flex flex-wrap items-center gap-3"><StatusBadge locale={locale} status={p.status} />{p.region && <span className="text-sm text-mist">{p.region[locale]}</span>}</div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {p.problem && <Reveal className={card}><h2 className="text-lg font-semibold">{t.projectsPage.problemTitle}</h2><p className="mt-2 text-mist">{p.problem[locale]}</p></Reveal>}
        {p.approach && <Reveal delay={80} className={card}><h2 className="text-lg font-semibold">{t.projectsPage.approachTitle}</h2><p className="mt-2 text-mist">{p.approach[locale]}</p></Reveal>}
      </div>
      {p.appHref && <Link href={p.appHref} className="btn mt-8 px-5 py-3">{t.projectsPage.app}</Link>}
    </Section>
    {p.modules && (
      <Section title={t.projectsPage.modulesTitle} tinted>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {p.modules.map((m, i) => (
            <Reveal as="li" key={m.key} delay={(i % 4) * 70} className={`group relative flex flex-col ${card}`}>
              <div className="flex items-start justify-between gap-2"><PlatformIcon k={m.key} /><StatusBadge locale={locale} status={m.status} /></div>
              <h3 className="mt-4 font-semibold leading-snug">{m.href ? <Link href={m.href} className="after:absolute after:inset-0 group-hover:text-electric">{m.title[locale]}</Link> : m.title[locale]}</h3>
              <p className="mt-2 text-sm text-mist">{m.text[locale]}</p>
            </Reveal>))}
        </ul>
      </Section>)}
    <div className="mx-auto max-w-6xl px-4 py-10"><Link href={ROUTES[locale].projects} className="font-semibold text-electric hover:underline">← {t.projectsPage.back}</Link></div>
  </>);
}

export function ResearchPage({ locale }: { locale: Locale }) {
  const t = DICT[locale].researchPage; const d = DICT[locale];
  return (<>
    <PageHero eyebrow="OLYERAS AI" title={t.title} lead={t.lead} />
    <Section title={t.approachTitle}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{t.approach.map((a, i) => (
        <Reveal as="li" key={a.t} delay={i * 70} className={card}><h3 className="flex items-center gap-2 font-semibold"><span className="size-2 rounded-full bg-electric" aria-hidden="true" />{a.t}</h3><p className="mt-2 text-sm text-mist">{a.d}</p></Reveal>))}</ul>
    </Section>
    <Section title={t.areasTitle} tinted>
      <ul className="grid gap-4 md:grid-cols-2">{t.areas.map((a, i) => (
        <Reveal as="li" key={a.t} delay={(i % 2) * 70} className={card}><div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{a.t}</h3><StatusBadge locale={locale} status={a.status} /></div><p className="mt-2 text-sm text-mist">{a.d}</p></Reveal>))}</ul>
    </Section>
    <Section title={t.collabTitle}>
      <p className="max-w-2xl text-mist">{t.collab}</p>
      <a href={`mailto:${CONTACT_EMAIL}`} className="btn mt-6">{d.cta.mail}: {CONTACT_EMAIL}</a>
    </Section>
  </>);
}

export function AboutPage({ locale }: { locale: Locale }) {
  const t = DICT[locale].aboutPage; const d = DICT[locale];
  return (<>
    <PageHero eyebrow="OLYERAS AI" title={t.title} lead={t.lead} />
    <Section><Reveal><p className="max-w-3xl text-lg text-white/90">{t.who}</p></Reveal>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Reveal className="rounded-2xl border border-electric/40 bg-signal/10 p-6"><h2 className="text-sm font-semibold uppercase tracking-wider text-electric">{t.missionTitle}</h2><p className="mt-3 text-xl font-semibold leading-snug">{t.mission}</p></Reveal>
        <Reveal delay={80} className="rounded-2xl border border-white/15 bg-white/[.03] p-6"><h2 className="text-sm font-semibold uppercase tracking-wider text-electric">{t.visionTitle}</h2><p className="mt-3 text-xl font-semibold leading-snug">{t.vision}</p></Reveal>
      </div>
    </Section>
    <Section title={t.valuesTitle} lead={d.slogan} tinted>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{d.values.map((v, i) => (
        <Reveal as="li" key={v.t} delay={i * 70} className={card}><span className="text-4xl font-bold text-electric/30">0{i + 1}</span><h3 className="mt-2 font-semibold">{v.t}</h3><p className="mt-2 text-sm text-mist">{v.d}</p></Reveal>))}</ol>
    </Section>
    <Section title={t.stageTitle}><p className="max-w-3xl text-mist">{t.stage}</p></Section>
  </>);
}

export function ContactPage({ locale }: { locale: Locale }) {
  const t = DICT[locale].contactPage;
  return (<>
    <PageHero eyebrow="OLYERAS AI" title={t.title} lead={t.lead} />
    <Section>
      <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-3 text-2xl font-bold text-electric hover:underline sm:text-3xl">{CONTACT_EMAIL}</a>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">{t.topics.map((x, i) => (
        <Reveal as="li" key={x.t} delay={i * 70} className={card}><h2 className="font-semibold">{x.t}</h2><p className="mt-2 text-sm text-mist">{x.d}</p></Reveal>))}</ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`mailto:${CONTACT_EMAIL}`} className="btn px-5 py-3">{t.mail}</a>
        <Link href="/kayit" className="inline-flex items-center rounded-lg px-5 py-3 font-semibold ring-1 ring-white/20 hover:bg-white/5">{t.register}</Link>
      </div>
      <p className="mt-6 text-sm text-mist">{t.privacy}</p>
    </Section>
  </>);
}
