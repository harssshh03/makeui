import { COMPONENTS_CATALOG, getComponentMeta } from "@/lib/components-catalog";
import { ogImage, ogSize } from "@/lib/og";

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
