import type { Metadata } from "next";
import { DICT, SITE_URL, type Locale } from "@/i18n/dict";
// Canlı alan adı olyerasai.com (D-016). Canlı dışı ortamlar dizine kapalı.
export function baseMetadata(locale: Locale): Metadata {
  const t = DICT[locale];
  return {
    metadataBase: new URL(process.env.SITE_URL || SITE_URL),
    title: { default: t.meta.title, template: "%s | OLYERAS AI" },
    description: t.meta.description,
    applicationName: "OLYERAS AI",
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg" },
    openGraph: { type: "website", siteName: "OLYERAS AI", title: t.meta.title, description: t.meta.description, locale: locale === "tr" ? "tr_TR" : "en_US" },
    robots: process.env.APP_ENV === "production" ? undefined : { index: false, follow: false },
  };
}
