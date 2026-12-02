import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "OLYERAS AI", short_name: "OLYERAS AI", start_url: "/", display: "standalone",
    background_color: "#f6f8fa", theme_color: "#0b1f33", lang: "tr", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
