"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarSimpleIcon } from "@phosphor-icons/react";

import { SavedIcon, ShelfIcon } from "@/components/brand/shelf-icons";
import { GlideTile } from "@/components/site/glide-tile";
import {
  getComponentMeta,
  itemsOf,
  kindOf,
  LIBRARY,
  type ComponentMeta,
  type LibraryKind,
} from "@/lib/components-catalog";
import { useSaved } from "@/lib/saved";
import { cn } from "@/lib/utils";

/** Long shelves are split by what the pieces do. Short ones are one plain list. */
const LISTS = Object.fromEntries(
  LIBRARY.map(({ kind }) => {
    const items = [...itemsOf(kind)].sort((a, b) => a.name.localeCompare(b.name));
    const groups = new Map<string, ComponentMeta[]>();
    for (const item of items) {
      const title = items.length > 12 ? item.category : "";
      groups.set(title, [...(groups.get(title) ?? []), item]);
    }
    return [kind, [...groups].sort(([a], [b]) => a.localeCompare(b))];
  }),
) as Record<LibraryKind, [string, ComponentMeta[]][]>;

const isOpen = () => document.documentElement.dataset.sidebar !== "closed";

function subscribe(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sidebar"] });
  return () => watch.disconnect();
}

function setOpen(open: boolean) {
  if (open) delete document.documentElement.dataset.sidebar;
  else document.documentElement.dataset.sidebar = "closed";
  try {
    localStorage.setItem("makeui-sidebar", open ? "open" : "closed");
  } catch {
    /* storage blocked */
  }
}

const row =
  "flex min-w-0 items-center rounded-lg px-2.5 no-underline outline-none transition-colors duration-100 focus-visible:bg-accent focus-visible:shadow-none";

/** Shelves on top, then only the shelf you are in. Lives in the layout, so it keeps its scroll position. */
export function DocsSidebar() {
  const pathname = usePathname();
  const open = React.useSyncExternalStore(subscribe, isOpen, () => true);
  const { saved } = useSaved();
  const list = React.useRef<HTMLElement>(null);

  const current = getComponentMeta(pathname.split("/")[2] ?? "");
  const here: LibraryKind | undefined = current
    ? kindOf(current)
    : LIBRARY.find((shelf) => shelf.href === pathname)?.kind;
  // Saved belongs to no shelf, so the last one stays on show there.
  const [shown, setShown] = React.useState<LibraryKind>(here ?? "component");
  if (here && here !== shown) setShown(here);

  // Only scroll when the current link is out of sight, and never move the page.
  React.useEffect(() => {
    const box = list.current;
    const link = box?.querySelector<HTMLElement>("[aria-current=page]");
    if (!box) return;
    if (!link) {
      box.scrollTop = 0;
      return;
    }
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 40 || top > box.clientHeight - 80) box.scrollTop += top - box.clientHeight / 3;
  }, [pathname]);

  const shelfRow = (href: string, label: string, icon: React.ReactNode, count: number, on: boolean) => (
    <Link
      key={href}
      href={href}
      aria-current={href === pathname ? "page" : undefined}
      className={cn(
        row,
        "group/shelf h-9 gap-3 text-sm",
        on ? "font-medium text-fg" : "text-body hover:text-fg",
      )}
    >
      <span className={cn("transition-colors duration-100", on ? "text-brand" : "text-muted group-hover/shelf:text-fg")}>
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {count ? <span className="text-xs font-normal text-muted tabular-nums">{count}</span> : null}
    </Link>
  );

  return (
    <aside className="docs-sidebar group/side sticky top-16 -ml-2.5 hidden h-[calc(100dvh-4rem)] shrink-0 overflow-hidden lg:block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="docs-sidebar-list"
        aria-label={open ? "Hide the sidebar" : "Show the sidebar"}
        title={open ? "Hide the sidebar" : "Show the sidebar"}
        className={cn(
          "absolute top-7 z-10 grid size-8 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted outline-none transition-[background-color,color,opacity] duration-150 hover:bg-accent hover:text-fg focus-visible:bg-accent focus-visible:opacity-100 focus-visible:shadow-none",
          open ? "right-3 opacity-0 group-hover/side:opacity-100 pointer-coarse:opacity-100" : "left-1",
        )}
      >
        <SidebarSimpleIcon className="size-4.5" aria-hidden="true" />
      </button>

      <nav
        ref={list}
        id="docs-sidebar-list"
        data-wide=""
        aria-label="Library"
        className="scroll-fade absolute inset-0 isolate w-[14.5rem] overflow-y-auto overscroll-contain px-px pt-7 pr-3 pb-16"
      >
        <GlideTile />
        <p className="mt-0 mb-2 flex h-8 items-center px-2.5 text-xs font-medium text-muted">Library</p>
        {LIBRARY.map((shelf) =>
          shelfRow(
            shelf.href,
            shelf.label,
            <ShelfIcon kind={shelf.kind} />,
            itemsOf(shelf.kind).length,
            shelf.kind === here,
          ),
        )}
        {shelfRow("/saved", "Saved", <SavedIcon />, saved.length, pathname === "/saved")}

        <div className="mt-8 space-y-6">
          {LISTS[shown].map(([title, items]) => (
            <div key={`${shown}-${title}`}>
              <h3 className="mt-0 mb-1.5 px-2.5 text-xs font-medium text-muted">
                {title || LIBRARY.find((s) => s.kind === shown)!.label}
              </h3>
              <ul className="m-0 list-none p-0">
                {items.map((item) => {
                  const active = pathname === `/components/${item.slug}`;
                  return (
                    <li key={item.slug}>
                      <Link
                        href={`/components/${item.slug}`}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          row,
                          "h-8 text-[13.5px]",
                          active ? "bg-accent font-medium text-fg" : "text-body hover:text-fg",
                        )}
                      >
                        <span className="truncate">{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}
