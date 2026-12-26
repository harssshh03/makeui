"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { CommandK, type CommandKGroup } from "@/components/ui/command-k";
import { useTheme } from "@/components/theme-toggle";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import { SUPPORT_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteSearch({ className }: { className?: string }) {
  const router = useRouter();
  const { dark, set } = useTheme();

  const groups = React.useMemo<CommandKGroup[]>(() => {
    const byCategory = new Map<string, typeof COMPONENTS_CATALOG>();
    for (const item of COMPONENTS_CATALOG) {
      const list = byCategory.get(item.category) ?? [];
      list.push(item);
      byCategory.set(item.category, list);
    }

    const componentGroups: CommandKGroup[] = Array.from(byCategory.entries()).map(
      ([heading, items]) => ({
        heading,
        items: items.map((c) => ({
          id: `comp-${c.slug}`,
          label: c.name,
          description: c.summary,
          keywords: [c.slug, c.category, ...c.dependencies],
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
            shortcut: ["G", "H"],
            onSelect: () => router.push("/"),
          },
          {
            id: "page-components",
            label: "All components",
            description: `Browse all ${COMPONENTS_CATALOG.length} components`,
            shortcut: ["G", "C"],
            onSelect: () => router.push("/components"),
          },
          {
            id: "page-registry",
            label: "Registry JSON",
            description: "Inspect /r/registry.json",
            onSelect: () => router.push("/r/registry.json"),
          },
          {
            id: "page-support",
            label: "Buy me a coffee",
            description: "Support MakeUI development",
            onSelect: () => window.open(SUPPORT_URL, "_blank", "noopener,noreferrer"),
          },
        ],
      },
      {
        heading: "Actions",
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
      placeholder="Search components, pages, or actions..."
      title="Search MakeUI"
      trigger={
        <button
          type="button"
          aria-label="Search site"
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface/70 px-2.5 text-xs text-muted shadow-[var(--shadow-tactile-surface)] outline-none transition-colors hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35",
            className,
          )}
        >
          <Search className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden rounded-sm bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted ring-1 ring-line sm:inline-flex">
            /
          </kbd>
        </button>
      }
    />
  );
}