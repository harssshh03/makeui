import type { MetadataRoute } from "next";
import { COMPONENTS_CATALOG, LIBRARY } from "@/lib/components-catalog";
import { PAGES_URL } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${PAGES_URL}/`, changeFrequency: "weekly", priority: 1.0 },
    ...LIBRARY.map(({ href }) => ({
      url: `${PAGES_URL}${href}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];

  const componentRoutes: MetadataRoute.Sitemap = COMPONENTS_CATALOG.map((item) => ({
    url: `${PAGES_URL}/components/${item.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...componentRoutes];
}
