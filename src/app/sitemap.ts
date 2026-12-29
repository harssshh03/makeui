import type { MetadataRoute } from "next";
import { COMPONENTS_CATALOG, LIBRARY } from "@/lib/components-catalog";
import { SITE_URL } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1.0 },
    ...LIBRARY.map(({ href }) => ({
      url: `${SITE_URL}${href}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];

  const componentRoutes: MetadataRoute.Sitemap = COMPONENTS_CATALOG.map((item) => ({
    url: `${SITE_URL}/components/${item.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...componentRoutes];
}
