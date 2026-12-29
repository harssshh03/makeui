"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretRightIcon } from "@phosphor-icons/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TreeRow {
  id: string;
  name: string;
  /** One number per column. Rows with children add up theirs. */
  values?: number[];
  children?: TreeRow[];
}

export interface TreeTableProps {
  rows: TreeRow[];
  /** Name of the first column, then of each number. */
  columns: string[];
  format?: (value: number) => string;
  /** Rows that are open at the start. */
  open?: string[];
  className?: string;
}

const add = (row: TreeRow, i: number): number => row.children?.reduce((n, c) => n + add(c, i), 0) ?? row.values?.[i] ?? 0;

/** Right opens, left closes, up and down walk. The last line is the sum of everything. */
export function TreeTable({ rows, columns, format = (v) => v.toLocaleString("en-US"), open: start = [], className }: TreeTableProps) {
  const spring = useSettle();
  const [open, setOpen] = React.useState(start);
  const numbers = columns.slice(1);
  const flat: { row: TreeRow; depth: number }[] = [];
  const walk = (list: TreeRow[], depth: number) => {
    for (const row of list) {
      flat.push({ row, depth });
      if (row.children && open.includes(row.id)) walk(row.children, depth + 1);
    }
  };
  walk(rows, 0);
  const flip = (id: string) => setOpen((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));
  const cols = { gridTemplateColumns: `minmax(0,1fr) repeat(${numbers.length}, minmax(4.5rem,auto))` };
  return (
    <div role="treegrid" aria-label={columns[0]} data-slot="tree-table" className={cn("w-full rounded-3xl bg-bg p-2 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <div role="row" style={cols} className="grid px-3 py-2 text-[13px] text-muted-foreground">
        {columns.map((c, i) => (
          <span key={c} role="columnheader" className={cn(i && "text-right")}>
            {c}
          </span>
        ))}
      </div>
      <AnimatePresence initial={false}>
        {flat.map(({ row, depth }) => {
          const isOpen = open.includes(row.id);
          return (
            <motion.div key={row.id} initial={{ height: 0, opacity: 0 }} animate={{ height: 40, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
              <div
                role="row"
                tabIndex={0}
                data-row
                aria-level={depth + 1}
                aria-expanded={row.children ? isOpen : undefined}
                onClick={() => row.children && flip(row.id)}
                onKeyDown={(e) => {
                  if (row.children && (e.key === "Enter" || (e.key === "ArrowRight" && !isOpen) || (e.key === "ArrowLeft" && isOpen))) flip(row.id);
                  const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                  if (!by) return;
                  e.preventDefault();
                  const all = [...(e.currentTarget.closest("[role=treegrid]")?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
                  all[all.indexOf(e.currentTarget) + by]?.focus();
                }}
                style={cols}
                className={cn("grid h-10 items-center rounded-2xl px-3 outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12", row.children && "cursor-pointer")}
              >
                <span role="gridcell" className="flex min-w-0 items-center gap-2" style={{ paddingLeft: depth * 20 }}>
                  <CaretRightIcon weight="bold" className={cn("size-3 shrink-0 text-muted-foreground transition-transform duration-200", !row.children && "invisible", isOpen && "rotate-90")} />
                  <span className={cn("truncate", row.children ? "font-medium" : "text-body")}>{row.name}</span>
                </span>
                {numbers.map((c, i) => (
                  <span key={c} role="gridcell" className={cn("text-right tabular-nums", !row.children && "text-body")}>
                    {format(add(row, i))}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
      <div role="row" style={cols} className="mt-1 grid h-11 items-center rounded-2xl bg-accent px-3 font-semibold">
        <span role="gridcell">All of it</span>
        {numbers.map((c, i) => (
          <span key={c} role="gridcell" className="text-right tabular-nums">
            {format(rows.reduce((n, r) => n + add(r, i), 0))}
          </span>
        ))}
      </div>
    </div>
  );
}
