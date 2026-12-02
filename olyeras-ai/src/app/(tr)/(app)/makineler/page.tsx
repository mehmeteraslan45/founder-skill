import { CatalogPage, type RawParams } from "@/components/CatalogPage";
export const dynamic = "force-dynamic";
export const metadata = { title: "Kiralık iş makineleri", description: "Didim ve çevresinde kiralık ekskavatör, beko loder, kamyon, lowbed ve vinç. Müsaitliğe göre filtreleyin, teklif isteyin." };
export default async function Page({ searchParams }: { searchParams: Promise<RawParams> }) {
  return <CatalogPage params={await searchParams} />;
}
