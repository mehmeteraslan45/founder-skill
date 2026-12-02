import type { Metadata } from "next";
import { AboutPage } from "@/components/corporate/Pages";
import { DICT, ROUTES } from "@/i18n/dict";
const t = DICT.tr.aboutPage;
export const metadata: Metadata = { title: t.title, description: t.lead, alternates: { canonical: ROUTES.tr.about, languages: { tr: ROUTES.tr.about, en: ROUTES.en.about } } };
export default function Page() { return <AboutPage locale="tr" />; }
