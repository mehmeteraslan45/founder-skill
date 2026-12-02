import Link from "next/link";
import { LoginForm } from "@/components/AuthForms";
export const metadata = { title: "Giriş" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const n = next && next.startsWith("/") && !next.startsWith("//") ? next : "/panel";
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Giriş</h1><LoginForm next={n} />
    <p className="muted">Hesabınız yok mu? <Link className="underline" href={`/kayit?next=${encodeURIComponent(n)}`}>Firma kaydı</Link></p></div>;
}
