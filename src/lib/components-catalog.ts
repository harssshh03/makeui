import { PIECES } from "@/lib/generated/pieces";

export type LibraryKind = "component" | "block" | "screen" | "ai";

/** The light half: enough for menus, search and cards. */
export interface ComponentMeta {
  slug: string;
  kind: LibraryKind;
  name: string;
  /** The group it sits in on its shelf. */
  category: string;
  summary: string;
  /** The day it was added, for as long as it counts as new. */
  isNew?: string;
}

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

/** The heavy half, only read on the server. */
export interface ComponentDetails {
  dependencies: string[];
  props: PropRow[];
  guide?: {
    use: string[];
    avoid: { text: string; instead?: string }[];
    pairs: string[];
  };
}

export const COMPONENTS_CATALOG = PIECES;

export const LIBRARY: { kind: LibraryKind; label: string; href: string; text: string }[] = [
  { kind: "component", label: "Components", href: "/components", text: "Single parts, from a button to a chart." },
  { kind: "block", label: "Blocks", href: "/blocks", text: "Finished sections you drop into a page." },
  { kind: "screen", label: "Screens", href: "/screens", text: "Whole pages, wired up and ready to fill." },
  { kind: "ai", label: "AI", href: "/ai", text: "Agents, chats and the work around them." },
];

/** What was added last, the newest first. */
export const NEWEST = PIECES.filter((p) => p.isNew).sort((a, b) => b.isNew!.localeCompare(a.isNew!));

const BY_SLUG = new Map(PIECES.map((p) => [p.slug, p]));
const BY_KIND = new Map(LIBRARY.map(({ kind }) => [kind, PIECES.filter((p) => p.kind === kind)]));

export const kindOf = (item: ComponentMeta): LibraryKind => item.kind;

export const itemsOf = (kind: LibraryKind) => BY_KIND.get(kind) ?? [];

export function getComponentMeta(slug: string): ComponentMeta | undefined {
  return BY_SLUG.get(slug);
}
