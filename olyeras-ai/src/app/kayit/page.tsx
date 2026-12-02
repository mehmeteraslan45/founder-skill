import { RegisterForm } from "@/components/AuthForms";
export const metadata = { title: "Firma kaydı" };
export default function Page() {
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Firma kaydı</h1><p className="muted">Kayıt ücretsizdir. Belgeleriniz pilot süresince elle doğrulanır.</p><RegisterForm /></div>;
}
