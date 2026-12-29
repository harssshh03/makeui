import type { Metadata } from "next";

import { COMPONENTS_CATALOG, itemsOf, LIBRARY, type ComponentMeta, type LibraryKind } from "@/lib/components-catalog";
import { PAGES_URL } from "@/lib/site-config";

/* What search engines, link previews and AI tools read about a page. */

export const SITE_TITLE = `MakeUI: ${COMPONENTS_CATALOG.length} React components, blocks and screens`;
export const SITE_TEXT = `${COMPONENTS_CATALOG.length} React components, blocks, screens and AI pieces for Tailwind CSS. Try them live, copy one shadcn command, and the code is yours.`;

/** What a piece is called in a title. */
export const NOUN: Record<LibraryKind, string> = {
  component: "React component",
  block: "React block",
  screen: "React screen",
  ai: "React AI component",
};

export const pieceUrl = (slug: string) => `${PAGES_URL}/components/${slug}`;

/** Title, description, the one right address, and how the page looks when somebody shares it. */
export function pageMeta({ title, description, path, plain }: { title: string; description: string; path: string; /** The same page as Markdown. */ plain?: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: plain ? { "text/markdown": plain } : undefined },
    openGraph: { type: "website", siteName: "MakeUI", locale: "en_US", url: path, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Facts about the page in a form that machines can read. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

const MAKER = { "@type": "Organization", "@id": `${PAGES_URL}/#maker`, name: "MakeUI", url: `${PAGES_URL}/`, logo: `${PAGES_URL}/icon-512.png` };

export const homeData = () => ({
  "@graph": [
    MAKER,
    { "@type": "WebSite", "@id": `${PAGES_URL}/#site`, name: "MakeUI", alternateName: "makeui", url: `${PAGES_URL}/`, description: SITE_TEXT, inLanguage: "en", publisher: { "@id": MAKER["@id"] } },
    { "@type": "ItemList", name: "The MakeUI library", itemListElement: LIBRARY.map((shelf, i) => ({ "@type": "ListItem", position: i + 1, name: shelf.label, url: `${PAGES_URL}${shelf.href}` })) },
  ],
});

export function shelfData(kind: LibraryKind) {
  const shelf = LIBRARY.find((s) => s.kind === kind)!;
  const items = itemsOf(kind);
  return {
    "@type": "CollectionPage",
    name: shelf.label,
    description: shelf.text,
    url: `${PAGES_URL}${shelf.href}`,
    isPartOf: { "@id": `${PAGES_URL}/#site` },
    mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: pieceUrl(item.slug) })) },
  };
}

export function pieceData(item: ComponentMeta) {
  const shelf = LIBRARY.find((s) => s.kind === item.kind)!;
  const steps = [
    { name: "MakeUI", item: `${PAGES_URL}/` },
    { name: shelf.label, item: `${PAGES_URL}${shelf.href}` },
    { name: item.name, item: pieceUrl(item.slug) },
  ];
  return {
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: steps.map((step, i) => ({ "@type": "ListItem", position: i + 1, ...step })) },
      {
        "@type": "SoftwareSourceCode",
        name: item.name,
        description: item.summary,
        url: pieceUrl(item.slug),
        programmingLanguage: "TypeScript",
        runtimePlatform: "React",
        codeSampleType: "full solution",
        keywords: [NOUN[item.kind], item.category, "Tailwind CSS", "shadcn"].join(", "),
        isPartOf: { "@id": `${PAGES_URL}/#site` },
        publisher: MAKER,
      },
    ],
  };
}
