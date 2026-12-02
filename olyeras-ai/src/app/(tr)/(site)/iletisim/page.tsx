import type { Metadata } from "next";
import { ContactPage } from "@/components/corporate/Pages";
import { DICT, ROUTES } from "@/i18n/dict";
const t = DICT.tr.contactPage;
export const metadata: Metadata = { title: t.title, description: t.lead, alternates: { canonical: ROUTES.tr.contact, languages: { tr: ROUTES.tr.contact, en: ROUTES.en.contact } } };
export default function Page() { return <ContactPage locale="tr" />; }
