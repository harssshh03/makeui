"use client";

import * as React from "react";
import { FileCodeIcon, FileIcon, FileImageIcon, FileTextIcon, FolderIcon, FolderOpenIcon } from "@phosphor-icons/react";

import { Fold } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TreeNode {
  name: string;
  children?: TreeNode[];
}

export interface TreeViewProps {
  nodes: TreeNode[];
  label: string;
  /** Paths that are open at the start, such as “src/app”. */
  open?: string[];
  onSelect?: (path: string) => void;
  className?: string;
}

const PICTURE = [
  [/\.(tsx?|jsx?|css|json)$/, FileCodeIcon],
  [/\.(avif|png|jpe?g|svg)$/, FileImageIcon],
  [/\.(md|txt)$/, FileTextIcon],
] as const;

/** Type a letter to jump to a name. Arrows open, close and walk. */
export function TreeView({ nodes, label, open: start = [], onSelect, className }: TreeViewProps) {
  const [open, setOpen] = React.useState(start);
  const [on, setOn] = React.useState<string | null>(null);
  const first = nodes[0]?.name;
  const flip = (path: string) => setOpen((all) => (all.includes(path) ? all.filter((x) => x !== path) : [...all, path]));

  const keys = (e: React.KeyboardEvent<HTMLElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-path]")].filter((x) => !x.closest("[inert]"));
    const here = document.activeElement as HTMLElement | null;
    const i = here ? all.indexOf(here) : -1;
    if (!here || i < 0) return;
    const path = here.dataset.path ?? "";
    const folder = here.getAttribute("aria-expanded");
    if (e.key === "ArrowDown") all[i + 1]?.focus();
    else if (e.key === "ArrowUp") all[i - 1]?.focus();
    else if (e.key === "Home") all[0]?.focus();
    else if (e.key === "End") all.at(-1)?.focus();
    else if (e.key === "ArrowRight" && folder === "false") flip(path);
    else if (e.key === "ArrowRight" && folder) all[i + 1]?.focus();
    else if (e.key === "ArrowLeft" && folder === "true") flip(path);
    else if (e.key === "ArrowLeft") all.find((x) => x.dataset.path === path.slice(0, path.lastIndexOf("/")))?.focus();
    else if (/^[a-z0-9]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) [...all.slice(i + 1), ...all].find((x) => x.textContent?.toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
    else return;
    e.preventDefault();
  };

  const list = (items: TreeNode[], base: string): React.ReactNode =>
    items.map((node) => {
      const path = base + node.name;
      const isOpen = open.includes(path);
      const Picture = node.children ? (isOpen ? FolderOpenIcon : FolderIcon) : (PICTURE.find(([test]) => test.test(node.name))?.[1] ?? FileIcon);
      return (
        <li key={path} role="none">
          <button
            type="button"
            role="treeitem"
            data-path={path}
            aria-selected={on === path}
            aria-expanded={node.children ? isOpen : undefined}
            tabIndex={on === path || (on === null && path === first) ? 0 : -1}
            onFocus={() => setOn(path)}
            onClick={() => (node.children ? flip(path) : onSelect?.(path))}
            className={cn("flex h-8 w-full cursor-pointer items-center gap-2 rounded-[10px] border-0 bg-transparent px-2 text-left text-fg outline-none transition-colors hover:bg-accent", on === path && "bg-brand/12 hover:bg-brand/16")}
          >
            <Picture weight={node.children ? "fill" : "regular"} className={cn("size-4.5 shrink-0", node.children ? "text-brand/75" : "text-muted-foreground")} />
            <span className="truncate">{node.name}</span>
          </button>
          {node.children ? (
            <Fold open={isOpen}>
              <ul role="group" className="relative m-0 ml-[17px] list-none p-0 pl-2.5 before:absolute before:inset-y-1 before:left-0 before:w-px before:bg-line-strong before:content-['']">
                {list(node.children, `${path}/`)}
              </ul>
            </Fold>
          ) : null}
        </li>
      );
    });

  return (
    <ul role="tree" aria-label={label} data-slot="tree-view" onKeyDown={keys} className={cn("m-0 w-full list-none p-0 text-sm text-fg", className)}>
      {list(nodes, "")}
    </ul>
  );
}
