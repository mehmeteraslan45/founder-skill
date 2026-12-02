import Link from "next/link";
import { Logo } from "../Logo";
import { DICT, CONTACT_EMAIL, ROUTES, type Locale, type PageKey } from "@/i18n/dict";
import { LangSwitch } from "./LangSwitch";

const ORDER: PageKey[] = ["home", "tech", "projects", "research", "about", "contact"];

export function CorporateHeader({ locale }: { locale: Locale }) {
  const t = DICT[locale]; const R = ROUTES[locale];
  const links = ORDER.map((k) => ({ href: R[k], label: t.nav[k] }));
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night/85 text-white backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3" aria-label={locale === "en" ? "Main" : "Ana menü"}>
        <Link href={R.home} aria-label="OLYERAS AI"><Logo dark /></Link>
        <ul className="hidden items-center gap-5 text-sm text-mist lg:flex">
          {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>)}
        </ul>
        <div className="flex items-center gap-2 text-sm">
          <LangSwitch locale={locale} label={t.nav.langLabel} text={t.nav.lang} />
          <Link href="/giris" className="btn hidden px-3 py-2 sm:inline-flex">{t.nav.login}</Link>
          {/* Mobil menü: JS gerektirmez (details/summary) */}
          <details className="group relative lg:hidden">
            <summary className="flex cursor-pointer list-none items-center rounded-md px-3 py-2 font-semibold ring-1 ring-white/15 [&::-webkit-details-marker]:hidden" aria-label={t.nav.menu}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <ul className="absolute right-0 mt-2 w-60 rounded-xl border border-white/10 bg-ink p-2 shadow-2xl">
              {links.map((l) => <li key={l.href}><Link href={l.href} className="block rounded-lg px-3 py-2.5 hover:bg-white/5">{l.label}</Link></li>)}
              <li className="mt-1 border-t border-white/10 pt-2"><Link href="/giris" className="btn w-full">{t.nav.login}</Link></li>
            </ul>
          </details>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ locale, dark = true }: { locale: Locale; dark?: boolean }) {
  const t = DICT[locale]; const R = ROUTES[locale];
  return (
    <footer className={dark ? "border-t border-white/10 bg-night text-mist" : "border-t border-line bg-white text-steel"}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo dark={dark} />
          <p className={`mt-3 font-semibold ${dark ? "text-white/90" : "text-ink"}`}>{t.slogan}</p>
          <p className="mt-2 max-w-md">{t.footer.independent}</p>
        </div>
        <ul className="space-y-1.5">{ORDER.slice(1).map((k) => <li key={k}><Link className="hover:underline" href={R[k]}>{t.nav[k]}</Link></li>)}</ul>
        <div className="space-y-1.5 md:text-right">
          <p><a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          <p><Link className="underline" href="/kvkk">{t.footer.kvkk}</Link></p>
          <p>© {new Date().getFullYear()} OLYERAS AI. {t.footer.rights}</p>
          {process.env.APP_ENV !== "production" && <p className={`font-semibold ${dark ? "text-red-300" : "text-bad"}`}>{t.footer.test}</p>}
        </div>
      </div>
    </footer>
  );
}
