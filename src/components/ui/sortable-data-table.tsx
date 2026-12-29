"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TableColumn<T> {
  key: keyof T & string;
  label: string;
  /** Numbers sit on the right. */
  number?: boolean;
  render?: (row: T) => React.ReactNode;
}

export interface SortableDataTableProps<T extends { id: string }> {
  columns: TableColumn<T>[];
  rows: T[];
  label: string;
  /** Column to sort by at the start. */
  sort?: keyof T & string;
  className?: string;
}

/** First press puts the biggest or the first letter on top, the second turns it around. */
export function SortableDataTable<T extends { id: string }>({ columns, rows, label, sort, className }: SortableDataTableProps<T>) {
  const spring = useSettle();
  const [by, setBy] = React.useState<{ key: string; down: boolean }>({ key: sort ?? columns[0]!.key, down: Boolean(columns.find((c) => c.key === sort)?.number) });
  const sorted = [...rows].sort((a, b) => {
    const [x, y] = [a[by.key as keyof T], b[by.key as keyof T]];
    const diff = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return by.down ? -diff : diff;
  });
  return (
    <div data-slot="sortable-data-table" className={cn("w-full overflow-x-auto rounded-3xl bg-bg p-2 text-sm text-fg shadow-[var(--shadow-tactile-surface)] [scrollbar-width:thin]", className)}>
      <table aria-label={label} className="w-full border-separate border-spacing-0">
        <thead>
          <tr>
            {columns.map((c) => {
              const on = by.key === c.key;
              return (
                <th key={c.key} aria-sort={on ? (by.down ? "descending" : "ascending") : "none"} className="p-0 pb-1 font-normal">
                  <button
                    type="button"
                    onClick={() => setBy({ key: c.key, down: on ? !by.down : Boolean(c.number) })}
                    className={cn(
                      "group flex h-9 w-full cursor-pointer items-center gap-1 rounded-[10px] border-0 bg-transparent px-3 text-[13px] whitespace-nowrap outline-none transition-colors hover:text-fg focus-visible:bg-accent",
                      c.number && "flex-row-reverse",
                      on ? "font-medium text-fg" : "text-muted-foreground",
                    )}
                  >
                    {c.label}
                    <CaretDownIcon weight="bold" className={cn("size-3 transition-[opacity,rotate] duration-200", on ? "opacity-100" : "opacity-0 group-hover:opacity-40", on && !by.down && "rotate-180")} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <motion.tr key={row.id} layout="position" transition={spring} className="group">
              {columns.map((c) => (
                <td key={c.key} className={cn("h-11 px-3 whitespace-nowrap transition-colors group-hover:bg-accent first:rounded-l-2xl last:rounded-r-2xl", c.number && "text-right tabular-nums", by.key === c.key ? "text-fg" : "text-body")}>
                  {c.render ? c.render(row) : c.number ? Number(row[c.key]).toLocaleString("en-US") : String(row[c.key])}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
