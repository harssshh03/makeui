import type { MetadataRoute } from "next";

import { SITE_TEXT } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MakeUI",
    short_name: "MakeUI",
    description: SITE_TEXT,
    lang: "en",
    start_url: "/",
    display: "standalone",
    background_color: "#fdfdfe",
    theme_color: "#6c70f1",
    categories: ["developer", "design"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
