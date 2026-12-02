import { CorporateHeader, SiteFooter } from "@/components/corporate/SiteChrome";
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (<div className="bg-night">
    <CorporateHeader locale="tr" />
    <main id="icerik">{children}</main>
    <SiteFooter locale="tr" />
  </div>);
}
