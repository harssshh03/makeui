import { COMPONENTS_CATALOG, getComponentMeta } from "@/lib/components-catalog";
import { ogImage, ogSize } from "@/lib/og";

// Picture of 2026-12-30. Put a new date here when it changes: that gives it a new address (see src/lib/og.tsx).
export const alt = "A piece of the MakeUI library";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return COMPONENTS_CATALOG.map((c) => ({ component: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ component: string }> }) {
  const meta = getComponentMeta((await params).component);
  return ogImage({
    kind: meta?.kind ?? "component",
    title: meta?.name ?? "MakeUI",
    text: meta?.summary ?? "React components, blocks and whole screens.",
  });
}
