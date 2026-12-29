"use client";

import * as React from "react";
import { motion } from "motion/react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ExpandingSearchProps {
  /** Runs when Enter is pressed. */
  onSearch?: (query: string) => void;
  placeholder?: string;
  /** Width when open, in pixels. */
  width?: number;
  /** Start open. */
  defaultOpen?: boolean;
  className?: string;
}

/** An icon until you need it. Closes by itself when it is empty and you leave. */
export function ExpandingSearch({ onSearch, placeholder = "Search", width = 260, defaultOpen = false, className }: ExpandingSearchProps) {
  const spring = useSettle();
  const [open, setOpen] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <motion.form
      role="search"
      data-slot="expanding-search"
      initial={false}
      animate={{ width: open ? width : 44 }}
      transition={spring}
      onSubmit={(e) => {
        e.preventDefault();
        if (open && query.trim()) onSearch?.(query.trim());
      }}
      onBlur={(e) => {
        if (!query && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        setQuery("");
        setOpen(false);
      }}
      className={cn("relative flex h-11 max-w-full items-center overflow-hidden rounded-full bg-bg text-sm text-fg shadow-[var(--shadow-tactile-surface)] focus-within:shadow-[var(--shadow-tactile-raised)]", className)}
    >
      <button
        type={open ? "submit" : "button"}
        aria-label={placeholder}
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          input.current?.focus();
        }}
        className="grid size-11 shrink-0 cursor-pointer place-items-center border-0 bg-transparent p-0 text-fg outline-none"
      >
        <MagnifyingGlassIcon className="size-4.5" />
      </button>
      <motion.input
        ref={input}
        aria-label={placeholder}
        placeholder={placeholder}
        tabIndex={open ? 0 : -1}
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => setQuery(e.target.value)}
        initial={false}
        animate={{ opacity: open ? 1 : 0, x: open ? 0 : 8 }}
        transition={spring}
        className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 pr-4 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
      />
    </motion.form>
  );
}
