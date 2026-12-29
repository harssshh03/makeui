import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";

import { COMPONENTS_CATALOG, getComponentMeta } from "@/lib/components-catalog";
import { markdown, onePiece } from "@/lib/plain";
import { pieceUrl } from "@/lib/seo";

/* A page of the library as Markdown. next.config.ts shows it at /components/<slug>.md */

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => COMPONENTS_CATALOG.map(({ slug }) => ({ slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const item = getComponentMeta((await params).slug);
  if (!item) notFound();
  const example = fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "src/components/demos", `${item.slug}.tsx`), "utf8").replace(/\r\n/g, "\n").trimEnd();
  // The page itself is the one to show in search results.
  return markdown(`${onePiece(item, example)}\n`, undefined, { link: `<${pieceUrl(item.slug)}>; rel="canonical"` });
}
