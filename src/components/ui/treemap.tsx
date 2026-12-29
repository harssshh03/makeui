"use client";

import * as React from "react";

import { useWidth, Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface TreemapItem {
  label: string;
  value: number;
  /** Change since last time, in percent. Decides the colour. */
  change?: number;
}

export interface TreemapProps {
  items: TreemapItem[];
  title: string;
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

interface Box extends TreemapItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Fills one side at a time and keeps every box as square as it can. */
function pack(items: TreemapItem[], w: number, h: number): Box[] {
  const total = items.reduce((n, i) => n + i.value, 0) || 1;
  const left = items.map((i) => ({ ...i, area: (i.value / total) * w * h })).sort((a, b) => b.area - a.area);
  const out: Box[] = [];
  let [x, y] = [0, 0];
  while (left.length) {
    const side = Math.min(w, h);
    const row = [left.shift()!];
    const worst = (r: typeof row) => {
      const s = r.reduce((n, i) => n + i.area, 0);
      return Math.max(...r.map((i) => Math.max((side * side * i.area) / (s * s), (s * s) / (side * side * i.area))));
    };
    while (left[0] && worst([...row, left[0]]) <= worst(row)) row.push(left.shift()!);
    const thick = row.reduce((n, i) => n + i.area, 0) / side || 0;
    let at = 0;
    for (const item of row) {
      const long = item.area / thick || 0;
      out.push(w >= h ? { ...item, x, y: y + at, w: thick, h: long } : { ...item, x: x + at, y, w: long, h: thick });
      at += long;
    }
    if (w >= h) [x, w] = [x + thick, w - thick];
    else [y, h] = [y + thick, h - thick];
  }
  return out;
}

/** Size is how big it is, colour is which way it went. */
export function Treemap({ items, title, format = String, height = 280, className }: TreemapProps) {
  const [ref, width] = useWidth();
  const [over, setOver] = React.useState<string | null>(null);
  const most = Math.max(...items.map((i) => Math.abs(i.change ?? 0)), 1);
  const tone = (c = 0) => (c === 0 ? "var(--accent)" : `color-mix(in srgb, var(${c > 0 ? "--chart-3" : "--chart-2"}) ${Math.round(16 + (Math.abs(c) / most) * 48)}%, var(--bg))`);
  return (
    <figure data-slot="treemap" className={cn("m-0 w-full text-fg", className)}>
      <div ref={ref} aria-hidden="true" className="relative overflow-hidden rounded-2xl" style={{ height }} onPointerLeave={() => setOver(null)}>
        {pack(items, width, height).map((b) => {
          const roomy = b.w > 74 && b.h > 48;
          return (
            <div
              key={b.label}
              onPointerEnter={() => setOver(b.label)}
              style={{ left: b.x + 1, top: b.y + 1, width: Math.max(0, b.w - 2), height: Math.max(0, b.h - 2), background: tone(b.change) }}
              className={cn("absolute overflow-hidden rounded-[7px] transition-opacity duration-150", over && over !== b.label && "opacity-60")}
            >
              {b.w > 44 && b.h > 24 ? (
                <span className="block truncate px-2.5 pt-2 leading-tight font-medium" style={{ fontSize: Math.min(20, Math.max(11, Math.sqrt(b.w * b.h) / 9)) }}>
                  {b.label}
                </span>
              ) : null}
              {roomy ? (
                <span className="block px-2.5 pt-0.5 text-xs tabular-nums opacity-75">
                  {over === b.label ? format(b.value) : b.change === undefined || b.change === 0 ? "Same" : `${b.change > 0 ? "+" : "−"}${Math.abs(b.change)}%`}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <figcaption className="mt-3 flex justify-between text-xs text-muted-foreground">
        <span>{over ? `${over}, ${format(items.find((i) => i.label === over)?.value ?? 0)}` : title}</span>
        <span className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-chart-2" />
            Down
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-chart-3" />
            Up
          </span>
        </span>
      </figcaption>
      <Numbers caption={title} head={["", title, "Change"]} rows={items.map((i) => [i.label, format(i.value), `${i.change ?? 0}%`])} />
    </figure>
  );
}
