import type { Metadata, Viewport } from "next";
import "../globals.css";
import { baseMetadata } from "@/lib/seo";
import { CorporateHeader, SiteFooter } from "@/components/corporate/SiteChrome";

export const metadata: Metadata = baseMetadata("en");
export const viewport: Viewport = { themeColor: "#05070d", width: "device-width", initialScale: 1 };

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-night antialiased">
        <a href="#content" className="sr-only focus:not-sr-only">Skip to content</a>
        <CorporateHeader locale="en" />
        <main id="content">{children}</main>
        <SiteFooter locale="en" />
      </body>
    </html>
  );
}
