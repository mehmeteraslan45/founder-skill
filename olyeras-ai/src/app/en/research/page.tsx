import type { Metadata } from "next";
import { ResearchPage } from "@/components/corporate/Pages";
import { DICT, ROUTES } from "@/i18n/dict";
const t = DICT.en.researchPage;
export const metadata: Metadata = { title: t.title, description: t.lead, alternates: { canonical: ROUTES.en.research, languages: { tr: ROUTES.tr.research, en: ROUTES.en.research } } };
export default function Page() { return <ResearchPage locale="en" />; }
