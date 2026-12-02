import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CatalogPage, type RawParams } from "@/components/CatalogPage";
import { listCategories } from "@/lib/db/repo";
export const dynamic = "force-dynamic";

async function findCat(slug: string) { return (await listCategories()).find((c) => c.slug === slug); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await findCat((await params).slug);
  return c ? { title: `Kiralık ${c.name}`, description: `Didim ve çevresinde kiralık ${c.name}: müsaitlik, liste fiyatı ve doğrulanmış firmalar. Teklif isteyin.` } : {};
}
export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<RawParams> }) {
  const c = await findCat((await params).slug);
  if (!c) notFound();
  return <CatalogPage params={await searchParams} category={c} />;
}
