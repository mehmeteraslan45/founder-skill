import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/corporate/SiteChrome";
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (<>
    <Header />
    <main id="icerik" className="mx-auto max-w-5xl px-4 py-6 sm:py-10">{children}</main>
    <SiteFooter locale="tr" dark={false} />
  </>);
}
