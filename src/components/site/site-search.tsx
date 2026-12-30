"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { CommandK, type CommandKGroup } from "@/components/site/command-k";
import { useTheme } from "@/components/theme-toggle";
import { COMPONENTS_CATALOG, itemsOf, kindOf, LIBRARY } from "@/lib/components-catalog";
import { SUPPORT_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteSearch({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { dark, set } = useTheme();

  const groups = React.useMemo<CommandKGroup[]>(() => {
    const byCategory = new Map<string, typeof COMPONENTS_CATALOG>();
    for (const item of COMPONENTS_CATALOG) {
      const kind = kindOf(item);
      const heading =
        kind === "component" ? item.category : LIBRARY.find((s) => s.kind === kind)!.label;
      byCategory.set(heading, [...(byCategory.get(heading) ?? []), item]);
    }

    const componentGroups: CommandKGroup[] = Array.from(byCategory.entries()).map(
      ([heading, items]) => ({
        heading,
        items: items.map((c) => ({
          id: `comp-${c.slug}`,
          label: c.name,
          description: c.summary,
          keywords: [c.slug, c.category],
          onSelect: () => router.push(`/components/${c.slug}`),
        })),
      }),
    );

    return [
      {
        heading: "Pages",
        items: [
          {
            id: "page-home",
            label: "Home",
            description: "Back to the MakeUI landing page",
            onSelect: () => router.push("/"),
          },
          ...LIBRARY.map((shelf) => ({
            id: `page-${shelf.kind}`,
            label: shelf.label,
            description: `${itemsOf(shelf.kind).length} pieces. ${shelf.text}`,
            onSelect: () => router.push(shelf.href),
          })),
          {
            id: "page-saved",
            label: "Saved",
            description: "The pieces you kept in this browser",
            onSelect: () => router.push("/saved"),
          },
          {
            id: "page-registry",
            label: "Registry JSON",
            description: "Inspect /r/registry.json",
            onSelect: () => router.push("/r/registry.json"),
          },
          {
            id: "page-support",
            label: "Support MakeUI",
            description: "Chip in through Dodo Payments",
            onSelect: () => window.open(SUPPORT_URL, "_blank", "noopener,noreferrer"),
          },
        ],
      },
      {
        heading: "This site",
        items: [
          {
            id: "act-theme",
            label: dark ? "Switch to light mode" : "Switch to dark mode",
            description: "Toggle the global theme",
            shortcut: ["T"],
            onSelect: () => set(!dark),
          },
        ],
      },
      ...componentGroups,
    ];
  }, [dark, router, set]);

  return (
    <CommandK
      groups={groups}
      hotkey="/"
      // That page has its own palette on the same keys.
      disableHotkeys={pathname === "/components/command-k"}
      placeholder="Search components and pages"
      title="Search MakeUI"
      trigger={
        <button
          type="button"
          aria-label="Search MakeUI"
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-[13px] text-body outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]",
            className,
          )}
        >
          <MagnifyingGlassIcon weight="bold" className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted sm:inline-flex">
            /
          </kbd>
        </button>
      }
    />
  );
}