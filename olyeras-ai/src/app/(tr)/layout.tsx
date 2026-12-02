import type { Metadata, Viewport } from "next";
import "../globals.css";
import { baseMetadata } from "@/lib/seo";

export const metadata: Metadata = baseMetadata("tr");
export const viewport: Viewport = { themeColor: "#05070d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">
        <a href="#icerik" className="sr-only focus:not-sr-only">İçeriğe geç</a>
        {children}
      </body>
    </html>
  );
}
