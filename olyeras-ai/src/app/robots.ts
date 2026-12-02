import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const prod = process.env.APP_ENV === "production";
  return prod ? { rules: { userAgent: "*", allow: "/", disallow: ["/panel", "/admin", "/talep/", "/api/"] }, sitemap: "https://ai.olyeras.com.tr/sitemap.xml" }
              : { rules: { userAgent: "*", disallow: "/" } };
}
