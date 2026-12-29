"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { Btn, Glow, Panel, Spin } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface EnrichRow {
  id: string;
  /** The columns that were there already. */
  cells: string[];
}

export interface EnrichColumnProps {
  /** Names of the columns that were there already. */
  head: string[];
  rows: EnrichRow[];
  /** Name of the new column. Empty before the first question. */
  column: string;
  /** What was found, by row id. Null means it looked and found nothing. */
  found: Record<string, { value: string; from?: string } | null>;
  /** Row ids it is working on right now. */
  busy: string[];
  /** Called with the description of a new column. */
  onFill: (what: string) => void;
  className?: string;
}

/** Say what you are missing. The new column fills in from top to bottom, and each value knows its source. */
export function EnrichColumn({ head, rows, column, found, busy, onFill, className }: EnrichColumnProps) {
  const reduced = useReducedMotion();
  const [text, setText] = React.useState("");
  const count = rows.filter((r) => found[r.id] !== undefined).length;
  const working = busy.length > 0;
  return (
    <Panel data-slot="enrich-column" className={cn("max-w-lg p-2", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim() || working) return;
          onFill(text.trim());
          setText("");
        }}
        className="flex items-center rounded-2xl bg-accent p-1 transition-colors focus-within:bg-brand/10"
      >
        <input value={text} autoComplete="off" aria-label="New column" placeholder="What else do you want to know?" onChange={(e) => setText(e.target.value)} className="h-10 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm" />
        <Btn type="submit" tone="solid" disabled={!text.trim() || working} className="h-10">
          Fill in
        </Btn>
      </form>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="text-[13px] text-muted-foreground">
              {head.map((h) => (
                <th key={h} scope="col" className="px-3 py-2.5 font-normal whitespace-nowrap">
                  {h}
                </th>
              ))}
              <th scope="col" className="w-1/2 rounded-t-xl bg-brand/8 px-3 py-2.5 font-medium text-brand-text">
                {working ? <Glow>{column}</Glow> : column}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const hit = found[r.id];
              return (
                <tr key={r.id} className="h-11">
                  {r.cells.map((c, j) => (
                    <td key={j} className={cn("px-3 whitespace-nowrap", j ? "text-body" : "font-medium")}>
                      {c}
                    </td>
                  ))}
                  <td className={cn("bg-brand/8 px-3", i === rows.length - 1 && "rounded-b-xl")}>
                    {hit ? (
                      <motion.span initial={reduced ? false : { opacity: 0, filter: "blur(4px)", y: 3 }} animate={{ opacity: 1, filter: "blur(0px)", y: 0 }} transition={{ duration: 0.25 }} className="flex items-baseline justify-between gap-2">
                        <span className="truncate">{hit.value}</span>
                        {hit.from ? <span className="hidden truncate text-xs text-muted-foreground sm:inline">{hit.from}</span> : null}
                      </motion.span>
                    ) : hit === null ? (
                      <span className="text-muted-foreground">Not found</span>
                    ) : busy.includes(r.id) ? (
                      <Spin className="size-3.5" />
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p role="status" className="m-0 px-3 pt-2.5 pb-1.5 text-[13px] text-muted-foreground tabular-nums">
        {working ? `${count} of ${rows.length} filled in` : count ? `Done, ${rows.filter((r) => found[r.id]).length} of ${rows.length} found` : "Nothing filled in yet"}
      </p>
    </Panel>
  );
}
