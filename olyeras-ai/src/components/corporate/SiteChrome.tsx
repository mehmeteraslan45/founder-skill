import Link from "next/link";
import { Logo } from "../Logo";
import { DICT, CONTACT_EMAIL, type Locale } from "@/i18n/dict";

export function CorporateHeader({ locale }: { locale: Locale }) {
  const t = DICT[locale]; const base = locale === "en" ? "/en" : "/";
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night/80 text-white backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3" aria-label={locale === "en" ? "Main" : "Ana menü"}>
        <Link href={base} aria-label="OLYERAS AI"><Logo dark /></Link>
        <div className="hidden items-center gap-6 text-sm text-mist md:flex">
          <a href={`${base}#platformlar`} className="hover:text-white">{t.nav.platforms}</a><a href={`${base}#nasil`} className="hover:text-white">{t.nav.how}</a>
          <a href={`${base}#ilkeler`} className="hover:text-white">{t.nav.principles}</a><a href={`${base}#iletisim`} className="hover:text-white">{t.nav.contact}</a>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Link href={t.nav.langHref} hrefLang={locale === "en" ? "tr" : "en"} lang={locale === "en" ? "tr" : "en"} className="rounded-md px-2.5 py-2 font-semibold text-mist ring-1 ring-white/15 hover:text-white" aria-label={t.nav.langLabel}>{t.nav.lang}</Link>
          <Link href="/giris" className="rounded-md px-3 py-2 font-medium hover:bg-white/5">{t.nav.login}</Link>
          <Link href="/kiralama" className="btn px-3 py-2">{t.nav.app}</Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ locale, dark = true }: { locale: Locale; dark?: boolean }) {
  const t = DICT[locale];
  return (
    <footer className={dark ? "border-t border-white/10 bg-night text-mist" : "border-t border-line bg-white text-steel"}>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm sm:grid-cols-[1fr_auto]">
        <div>
          <Logo dark={dark} />
          <p className={`mt-2 font-medium ${dark ? "text-white/90" : "text-ink"}`}>{t.slogan}</p>
          <p className="mt-2 max-w-xl">{t.footer.independent}</p>
        </div>
        <div className="space-y-1 sm:text-right">
          <p><a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          <p><Link className="underline" href="/kvkk">{t.footer.kvkk}</Link></p>
          <p>© {new Date().getFullYear()} OLYERAS AI. {t.footer.rights}</p>
          {process.env.APP_ENV !== "production" && <p className={`font-semibold ${dark ? "text-red-300" : "text-bad"}`}>{t.footer.test}</p>}
        </div>
      </div>
    </footer>
  );
}
