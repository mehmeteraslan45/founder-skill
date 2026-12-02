import type { NextConfig } from "next";
// CSP: Next.js App Router satır içi betikleri nonce olmadan 'unsafe-inline' gerektirir (bilinen sınır, SECURITY.md).
// Geliştirme sunucusu (HMR) 'unsafe-eval' ister; üretim derlemesinde yoktur.
const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-ancestors 'none'", "form-action 'self'", "base-uri 'self'", "object-src 'none'",
].join("; ");
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(self), microphone=(self)" },
];
const config: NextConfig = {
  poweredByHeader: false,
  output: "standalone",          // Docker imajı için yalın sunucu paketi
  serverExternalPackages: ["pg"],
  async headers() { return [{ source: "/(.*)", headers: securityHeaders }]; },
};
export default config;
