import { RegisterForm } from "@/components/AuthForms";
export const metadata = { title: "Firma kaydı" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const n = next && next.startsWith("/") && !next.startsWith("//") ? next : "/panel";
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Firma kaydı</h1><p className="muted">Kayıt ücretsizdir. Belgeleriniz pilot süresince elle doğrulanır.</p><RegisterForm next={n} /></div>;
}
