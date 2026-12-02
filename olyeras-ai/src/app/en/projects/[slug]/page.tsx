import type { Metadata } from "next";
import { ProjectDetailPage } from "@/components/corporate/Pages";
import { PROJECTS, projectBySlug } from "@/content/projects";
import { projectPath } from "@/i18n/dict";
export const dynamicParams = false;
export function generateStaticParams() { return PROJECTS.map((p) => ({ slug: p.slug.en })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = projectBySlug("en", (await params).slug); if (!p) return {};
  return { title: p.title.en, description: p.summary.en, alternates: { canonical: projectPath("en", p.slug.en), languages: { tr: projectPath("tr", p.slug.tr), en: projectPath("en", p.slug.en) } } };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { return <ProjectDetailPage locale="en" slug={(await params).slug} />; }
