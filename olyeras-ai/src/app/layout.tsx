import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "OLYERAS AI | İş makinesi kiralama ve hafriyat teklifleri", template: "%s | OLYERAS AI" },
  description: "İhtiyacınızı yazın; iş makinesi, hafriyat ve nakliye için doğrulanmış firmalardan teklif toplayın, karşılaştırın. Didim pilot bölgesi.",
  manifest: "/manifest.webmanifest",
  robots: process.env.APP_ENV === "production" ? undefined : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#0b1f33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">
        <a href="#icerik" className="sr-only focus:not-sr-only">İçeriğe geç</a>
        <Header />
        <main id="icerik" className="mx-auto max-w-5xl px-4 py-6 sm:py-10">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-steel">
          OLYERAS AI bir aracılık platformudur; hizmeti tedarikçi firma sunar. Fiyat ve müsaitlik bilgileri yalnızca firmalardan gelir.
          {process.env.APP_ENV !== "production" && <strong className="ml-2 text-bad">YEREL / TEST ORTAMI</strong>}
        </footer>
      </body>
    </html>
  );
}
