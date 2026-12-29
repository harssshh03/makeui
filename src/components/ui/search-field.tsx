"use client";

import * as React from "react";
import { motion } from "motion/react";
import { MagnifyingGlassIcon, XCircleIcon } from "@phosphor-icons/react";

import { Btn, Fold, settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SearchFieldItem {
  id: string;
  title: string;
  note?: string;
}

export interface SearchFieldProps {
  /** Everything that can be found. */
  items: SearchFieldItem[];
  /** Runs when a result is picked. */
  onPick?: (item: SearchFieldItem) => void;
  placeholder?: string;
  /** Text to start with. */
  defaultQuery?: string;
  /** Most results to show. */
  max?: number;
  className?: string;
}

/** Finds as you type. The part that matched is the part in full colour. */
export function SearchField({ items, onPick, placeholder = "Search", defaultQuery = "", max = 5, className }: SearchFieldProps) {
  const id = React.useId();
  const [query, setQuery] = React.useState(defaultQuery);
  const [at, setAt] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const found = q ? items.filter((item) => `${item.title} ${item.note ?? ""}`.toLowerCase().includes(q)).slice(0, max) : [];
  const current = Math.min(at, found.length - 1);

  const pick = (item: SearchFieldItem) => {
    setQuery(item.title);
    onPick?.(item);
  };

  return (
    <search data-slot="search-field" className={cn("block w-full max-w-sm rounded-[20px] bg-bg text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <div className="flex h-12 items-center gap-2.5 pr-2 pl-4">
        <MagnifyingGlassIcon className="size-4.5 shrink-0 text-muted-foreground" />
        <input
          ref={input}
          role="combobox"
          aria-expanded={found.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={found[current] ? `${id}-${found[current].id}` : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (found.length) setAt((current + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
            } else if (e.key === "Enter" && found[current]) pick(found[current]);
            else if (e.key === "Escape") setQuery("");
          }}
          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
        />
        <motion.span initial={false} animate={{ opacity: query ? 1 : 0, scale: query ? 1 : 0.6 }} transition={settle} inert={!query}>
          <Btn
            size="icon"
            tone="quiet"
            aria-label="Clear"
            className="rounded-full"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            <XCircleIcon weight="fill" className="size-4.5" />
          </Btn>
        </motion.span>
      </div>
      <Fold open={q.length > 0} className="px-1.5 pb-1.5">
        <ul id={`${id}-list`} role="listbox" aria-label="Results" className="m-0 flex list-none flex-col p-0">
          {found.map((item, i) => {
            const start = item.title.toLowerCase().indexOf(q);
            return (
              <li key={item.id} id={`${id}-${item.id}`} role="option" aria-selected={i === current}>
                <button
                  type="button"
                  tabIndex={-1}
                  onPointerMove={() => setAt(i)}
                  onClick={() => pick(item)}
                  className={cn(
                    "flex h-10 w-full cursor-pointer items-center justify-between gap-4 rounded-[14px] border-0 bg-transparent px-3 text-left text-muted-foreground",
                    i === current && "bg-accent",
                  )}
                >
                  <span className="truncate">
                    {start < 0 ? (
                      item.title
                    ) : (
                      <>
                        {item.title.slice(0, start)}
                        <span className="font-medium text-fg">{item.title.slice(start, start + q.length)}</span>
                        {item.title.slice(start + q.length)}
                      </>
                    )}
                  </span>
                  <span className="shrink-0 text-xs">{item.note}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {found.length === 0 ? <p className="m-0 px-3 py-2.5 text-muted-foreground">Nothing for “{query.trim()}”</p> : null}
      </Fold>
    </search>
  );
}
