import Link from "next/link";
import { LoginForm } from "@/components/AuthForms";
export const metadata = { title: "Giriş" };
export default function Page() {
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Giriş</h1><LoginForm /><p className="muted">Hesabınız yok mu? <Link className="underline" href="/kayit">Firma kaydı</Link></p></div>;
}
