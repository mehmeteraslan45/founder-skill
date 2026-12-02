import type { Metadata } from "next";
import { TechnologiesPage } from "@/components/corporate/Pages";
import { DICT, ROUTES } from "@/i18n/dict";
const t = DICT.tr.techPage;
export const metadata: Metadata = { title: t.title, description: t.lead, alternates: { canonical: ROUTES.tr.tech, languages: { tr: ROUTES.tr.tech, en: ROUTES.en.tech } } };
export default function Page() { return <TechnologiesPage locale="tr" />; }
