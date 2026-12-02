"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES, type Locale, type PageKey } from "@/i18n/dict";
import { PROJECTS } from "@/content/projects";

/** Bulunulan sayfanın diğer dildeki karşılığına gider (proje sayfaları dahil). */
export function counterpart(path: string, from: Locale): string {
  const to: Locale = from === "tr" ? "en" : "tr";
  const clean = path.replace(/\/$/, "") || "/";
  for (const k of Object.keys(ROUTES[from]) as PageKey[]) if (ROUTES[from][k] === clean) return ROUTES[to][k];
  const base = ROUTES[from].projects + "/";
  if (clean.startsWith(base)) { const p = PROJECTS.find((x) => x.slug[from] === clean.slice(base.length)); if (p) return `${ROUTES[to].projects}/${p.slug[to]}`; }
  return ROUTES[to].home;
}
export function LangSwitch({ locale, label, text }: { locale: Locale; label: string; text: string }) {
  const path = usePathname() || "/";
  const other = locale === "tr" ? "en" : "tr";
  return <Link href={counterpart(path, locale)} hrefLang={other} lang={other} aria-label={label} className="rounded-md px-2.5 py-2 font-semibold text-mist ring-1 ring-white/15 hover:text-white">{text}</Link>;
}
