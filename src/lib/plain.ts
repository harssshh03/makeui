import { COMPONENTS_CATALOG, getComponentMeta, itemsOf, LIBRARY, type ComponentMeta } from "@/lib/components-catalog";
import { DETAILS } from "@/lib/generated/details";
import { pieceUrl } from "@/lib/seo";
import { PAGES_URL, REGISTRY_BASE_URL } from "@/lib/site-config";

/* The library as Markdown, for AI tools: /llms.txt, /llms-full.txt and /components/<slug>.md */

export const markdown = (text: string, type = "text/markdown", more?: Record<string, string>) => new Response(text, { headers: { "content-type": `${type}; charset=utf-8`, ...more } });

const INSTALL = `## Install

Every piece is a file you own. The shadcn CLI puts it in \`components/ui\`, together with what it needs:

\`\`\`bash
npx shadcn@latest add ${REGISTRY_BASE_URL}/<slug>.json
\`\`\`

To use short names, add the registry to \`components.json\`:

\`\`\`json
{ "registries": { "@makeui": "${REGISTRY_BASE_URL}/{name}.json" } }
\`\`\`

After that, \`npx shadcn@latest add @makeui/button\` is enough.

Your project needs React 19, Tailwind CSS v4 and the \`@/\` import path.`;

/** The short list, in the form of llmstxt.org. */
export const shortList = () =>
  [
    "# MakeUI",
    `> ${COMPONENTS_CATALOG.length} React components, blocks, screens and AI pieces for Tailwind CSS v4. You copy the source into your project with the shadcn CLI. They work with a keyboard, in dark mode and with reduced motion.`,
    `Each link below is the Markdown version of a page: when to use the piece, its props and an example. Leave out \`.md\` to see it running. The source is at \`${REGISTRY_BASE_URL}/<slug>.json\`, and everything in one file is at ${PAGES_URL}/llms-full.txt`,
    INSTALL,
    ...LIBRARY.map((shelf) => `## ${shelf.label}\n\n${itemsOf(shelf.kind).map((item) => `- [${item.name}](${pieceUrl(item.slug)}.md): ${item.summary}`).join("\n")}`),
  ].join("\n\n") + "\n";

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\s+/g, " ");

/** One piece. `example` is the code of its demo. */
export function onePiece(item: ComponentMeta, example?: string, level = 1) {
  const { props, guide, dependencies } = DETAILS[item.slug]!;
  const h = "#".repeat(level);
  const list = (lines: string[]) => lines.map((line) => `- ${line}`).join("\n");
  return [
    `${h} ${item.name}`,
    item.summary,
    `Page: ${pieceUrl(item.slug)}`,
    `\`\`\`bash\nnpx shadcn@latest add ${REGISTRY_BASE_URL}/${item.slug}.json\n\`\`\``,
    dependencies.length ? `Also installs: ${dependencies.join(", ")}` : "",
    guide ? `${h}# When to use it\n\n${list(guide.use)}` : "",
    guide?.avoid.length ? `${h}# When to pick something else\n\n${list(guide.avoid.map(({ text, instead }) => (instead ? `${text} Try ${getComponentMeta(instead)?.name ?? instead} (\`${instead}\`).` : text)))}` : "",
    props.length ? `${h}# Props\n\n| Prop | Type | Default | Description |\n| --- | --- | --- | --- |\n${props.map((p) => `| \`${p.name}\` | ${p.type ? `\`${cell(p.type)}\`` : ""} | ${p.default ? `\`${cell(p.default)}\`` : ""} | ${cell(p.description)} |`).join("\n")}` : "",
    example ? `${h}# Example\n\n\`\`\`tsx\n${example}\n\`\`\`` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Every piece with its props, without the examples. */
export const everything = () =>
  ["# MakeUI, the whole library", INSTALL, ...LIBRARY.map((shelf) => [`# ${shelf.label}`, shelf.text, ...itemsOf(shelf.kind).map((item) => onePiece(item, undefined, 2))].join("\n\n"))].join("\n\n") + "\n";
