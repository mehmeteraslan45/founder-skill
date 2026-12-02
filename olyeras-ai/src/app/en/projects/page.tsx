import type { Metadata } from "next";
import { ProjectsPage } from "@/components/corporate/Pages";
import { DICT, ROUTES } from "@/i18n/dict";
const t = DICT.en.projectsPage;
export const metadata: Metadata = { title: t.title, description: t.lead, alternates: { canonical: ROUTES.en.projects, languages: { tr: ROUTES.tr.projects, en: ROUTES.en.projects } } };
export default function Page() { return <ProjectsPage locale="en" />; }
