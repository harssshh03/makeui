"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface GridColumn {
  key: string;
  label: string;
  type?: "text" | "number";
  /** Share of the width, 1 unless you say so. */
  grow?: number;
}

export type GridRow = Record<string, string | number>;

export interface DataGridProps {
  columns: GridColumn[];
  rows: GridRow[];
  onChange: (rows: GridRow[]) => void;
  label: string;
  className?: string;
}

/** Arrows move, typing replaces, Enter edits, Escape changes its mind, Ctrl Z goes back. */
export function DataGrid({ columns, rows, onChange, label, className }: DataGridProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const [at, setAt] = React.useState({ r: 0, c: 0 });
  const [edit, setEdit] = React.useState<string | null>(null);
  const [past, setPast] = React.useState<GridRow[][]>([]);
  const cols = columns.map((c) => `minmax(0,${c.grow ?? 1}fr)`).join(" ");

  const go = (r: number, c: number) => {
    const to = { r: Math.min(rows.length - 1, Math.max(0, r)), c: Math.min(columns.length - 1, Math.max(0, c)) };
    setAt(to);
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-cell="${to.r}-${to.c}"]`)?.focus());
  };
  const put = (value: string) => {
    const col = columns[at.c]!;
    const next = col.type === "number" ? Number(value.replace(/[^\d.-]/g, "")) || 0 : value.trim();
    if (next !== rows[at.r]?.[col.key]) {
      setPast([...past.slice(-19), rows]);
      onChange(rows.map((row, i) => (i === at.r ? { ...row, [col.key]: next } : row)));
    }
    setEdit(null);
  };

  return (
    <div ref={box} role="grid" aria-label={label} data-slot="data-grid" className={cn("w-full overflow-hidden rounded-2xl bg-bg p-1.5 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <div role="row" className="grid text-xs text-muted-foreground" style={{ gridTemplateColumns: cols }}>
        {columns.map((c) => (
          <span key={c.key} role="columnheader" className={cn("truncate px-3 py-2", c.type === "number" && "text-right")}>
            {c.label}
          </span>
        ))}
      </div>
      {rows.map((row, r) => (
        <div key={r} role="row" className="grid rounded-[10px] odd:bg-accent/50" style={{ gridTemplateColumns: cols }}>
          {columns.map((col, c) => {
            const on = at.r === r && at.c === c;
            const editing = on && edit !== null;
            return (
              <div
                key={col.key}
                role="gridcell"
                data-cell={`${r}-${c}`}
                tabIndex={on && !editing ? 0 : -1}
                aria-selected={on}
                onFocus={() => setAt({ r, c })}
                onDoubleClick={() => setEdit(String(row[col.key] ?? ""))}
                onKeyDown={(e) => {
                  if (editing) return;
                  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
                  if (step) {
                    e.preventDefault();
                    go(r + step[0]!, c + step[1]!);
                  } else if (e.key === "Enter" || e.key === "F2") {
                    e.preventDefault();
                    setEdit(String(row[col.key] ?? ""));
                  } else if (e.key === "Backspace" || e.key === "Delete") {
                    put("");
                  } else if ((e.ctrlKey || e.metaKey) && e.key === "z") {
                    e.preventDefault();
                    const before = past.at(-1);
                    if (before) {
                      onChange(before);
                      setPast(past.slice(0, -1));
                    }
                  } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    setEdit(e.key);
                  }
                }}
                className={cn(
                  "h-9 cursor-default truncate rounded-[10px] px-3 leading-9 outline-none focus:bg-brand/14",
                  col.type === "number" && "text-right tabular-nums",
                  editing && "bg-brand/14 p-0",
                )}
              >
                {editing ? (
                  <input
                    autoFocus
                    aria-label={`${col.label}, row ${r + 1}`}
                    value={edit}
                    inputMode={col.type === "number" ? "decimal" : undefined}
                    onChange={(e) => setEdit(e.target.value)}
                    onBlur={() => put(edit)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Enter") {
                        put(edit);
                        go(r + 1, c);
                      } else if (e.key === "Tab") {
                        e.preventDefault();
                        put(edit);
                        go(r, c + (e.shiftKey ? -1 : 1));
                      } else if (e.key === "Escape") {
                        setEdit(null);
                        go(r, c);
                      }
                    }}
                    className={cn("size-full border-0 bg-transparent px-3 text-inherit outline-none", col.type === "number" && "text-right tabular-nums")}
                  />
                ) : col.type === "number" ? (
                  Number(row[col.key]).toLocaleString("en-US")
                ) : (
                  row[col.key]
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
