import { MfaForm } from "@/components/SecurityForms";
export const metadata = { title: "İki aşamalı doğrulama" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const n = next && next.startsWith("/") && !next.startsWith("//") ? next : "/panel";
  return <div className="space-y-4"><h1 className="text-2xl font-bold">İki aşamalı doğrulama</h1><MfaForm next={n} /></div>;
}
