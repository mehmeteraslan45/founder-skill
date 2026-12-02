import type { Metadata } from "next";
import { Landing } from "@/components/corporate/Landing";
export const metadata: Metadata = { alternates: { canonical: "/", languages: { tr: "/", en: "/en" } } };
export default function Page() { return <Landing locale="tr" />; }
