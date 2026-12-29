"use client";

import * as React from "react";
import { CaretRightIcon } from "@phosphor-icons/react";

import { Fold, useCopy, scrolls } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export interface JsonViewerProps {
  data: Json;
  /** How many levels are open at the start. */
  open?: number;
  className?: string;
}

const isBox = (v: Json): v is Json[] | { [key: string]: Json } => typeof v === "object" && v !== null;

/** Folded parts say how much is in them. Press a value to copy the way to it. */
export function JsonViewer({ data, open = 1, className }: JsonViewerProps) {
  const { copied, copy } = useCopy();
  return (
    <div data-slot="json-viewer" className={cn("w-full rounded-2xl bg-bg p-2 font-mono text-[13px] leading-7 text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <div className={cn("overflow-x-auto", scrolls)}>
        <Row name="" value={data} path="" depth={0} start={open} onCopy={copy} copied={copied} />
      </div>
      <p aria-live="polite" className="m-0 h-7 truncate px-2 font-sans text-xs leading-7 text-muted-foreground">
        {copied ? `Copied ${copied}` : "Press a value to copy its path"}
      </p>
    </div>
  );
}

function Row({ name, value, path, depth, start, onCopy, copied }: { name: string; value: Json; path: string; depth: number; start: number; onCopy: (path: string) => void; copied: string | null }) {
  const [open, setOpen] = React.useState(depth < start);
  const pad = { paddingLeft: 8 + depth * 18 };
  const row = "flex w-full min-w-max cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent py-0 pr-3 text-left font-[inherit] text-[length:inherit] leading-7 text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-brand/14";
  const label = name ? <span className="text-body">{name}</span> : null;
  if (!isBox(value)) {
    const ink = value === null ? "text-muted-foreground" : typeof value === "string" ? "text-success" : typeof value === "number" ? "text-[#a94a0c] dark:text-[#ffb48f]" : "text-brand-text";
    return (
      <button type="button" title={path} style={pad} onClick={() => onCopy(path)} className={cn(row, copied === path && "bg-success/12 hover:bg-success/12")}>
        <span className="w-3.5" />
        {label}
        <span className={ink}>{typeof value === "string" ? `“${value}”` : String(value)}</span>
      </button>
    );
  }
  const list = Array.isArray(value);
  const kids = list ? value.map((v, i) => [String(i), v] as const) : Object.entries(value);
  return (
    <div>
      <button type="button" aria-expanded={open} style={pad} onClick={() => setOpen(!open)} className={row}>
        <CaretRightIcon weight="bold" className={cn("size-3 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-90")} />
        {label ?? <span className="text-body">{list ? "List" : "Answer"}</span>}
        <span className={cn("rounded-md bg-accent px-1.5 font-sans text-[11px] leading-5 text-muted-foreground transition-opacity", open && "opacity-0")}>
          {kids.length} {list ? (kids.length === 1 ? "item" : "items") : kids.length === 1 ? "key" : "keys"}
        </span>
      </button>
      <Fold open={open}>
        {kids.map(([k, v]) => (
          <Row key={k} name={k} value={v} path={list ? `${path}[${k}]` : path ? `${path}.${k}` : k} depth={depth + 1} start={start} onCopy={onCopy} copied={copied} />
        ))}
      </Fold>
    </div>
  );
}
