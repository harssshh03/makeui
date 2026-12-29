"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { useWidth, Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface SankeyNode {
  id: string;
  label: string;
}

export interface SankeyLink {
  from: string;
  to: string;
  value: number;
}

export interface SankeyFlowProps {
  /** Columns from left to right, each with its boxes from top to bottom. */
  columns: SankeyNode[][];
  links: SankeyLink[];
  title: string;
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

/** Point at a box to follow only what goes through it. */
export function SankeyFlow({ columns, links, title, format = String, height = 260, className }: SankeyFlowProps) {
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [over, setOver] = React.useState<string | null>(null);
  const bar = 8;
  const gap = 14;
  const size = (id: string) =>
    Math.max(
      links.filter((l) => l.from === id).reduce((n, l) => n + l.value, 0),
      links.filter((l) => l.to === id).reduce((n, l) => n + l.value, 0),
    );
  const scale = Math.min(...columns.map((c) => (height - gap * (c.length - 1)) / (c.reduce((n, node) => n + size(node.id), 0) || 1)));
  const boxes = new Map<string, { x: number; y: number; h: number; col: number; label: string }>();
  columns.forEach((col, c) => {
    const tall = col.reduce((n, node) => n + size(node.id) * scale, 0) + gap * (col.length - 1);
    let y = (height - tall) / 2;
    for (const node of col) {
      const h = size(node.id) * scale;
      boxes.set(node.id, { x: (c / (columns.length - 1)) * (width - bar), y, h, col: c, label: node.label });
      y += h + gap;
    }
  });
  const place = (id: string) => boxes.get(id) ?? { x: 0, y: 0, h: 0, col: 0, label: "" };
  const ribbons = links.map((l) => {
    const [a, b] = [place(l.from), place(l.to)];
    const before = (test: (o: SankeyLink) => boolean, order: (o: SankeyLink) => number) => links.filter((o) => test(o) && order(o) < order(l)).reduce((n, o) => n + o.value * scale, 0);
    const y1 = a.y + before((o) => o.from === l.from, (o) => place(o.to).y) + (l.value * scale) / 2;
    const y2 = b.y + before((o) => o.to === l.to, (o) => place(o.from).y) + (l.value * scale) / 2;
    const [x1, x2] = [a.x + bar + 1, b.x - 1];
    const mid = (x1 + x2) / 2;
    return { ...l, d: `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`, w: Math.max(1, l.value * scale) };
  });

  return (
    <figure data-slot="sankey-flow" className={cn("m-0 w-full text-xs", className)}>
      <div ref={ref} onPointerLeave={() => setOver(null)}>
        <svg width={width} height={height} aria-hidden="true" className="block max-w-full overflow-visible">
          {ribbons.map((r) => {
            const on = over === null || over === r.from || over === r.to;
            return (
              <motion.path
                key={`${r.from}${r.to}`}
                d={r.d}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth={r.w}
                initial={reduced ? false : { pathLength: 0, strokeOpacity: 0.2 }}
                animate={{ pathLength: 1, strokeOpacity: over === null ? 0.2 : on ? 0.45 : 0.06 }}
                transition={{ pathLength: { duration: 0.9, ease: [0.2, 0, 0, 1], delay: place(r.from).col * 0.25 }, strokeOpacity: { duration: 0.15 } }}
              />
            );
          })}
          {[...boxes].map(([id, b]) => {
            const end = b.col === columns.length - 1;
            return (
              <g key={id} onPointerEnter={() => setOver(id)}>
                <rect x={end ? b.x - 90 : b.x - 6} y={b.y - gap / 2} width="104" height={b.h + gap} fill="transparent" />
                <rect x={b.x} y={b.y} width={bar} height={Math.max(2, b.h)} rx="3" fill="var(--chart-1)" />
                <text x={end ? b.x - 8 : b.x + bar + 8} y={b.y + b.h / 2} dy={b.h > 30 ? "-0.2em" : "0.35em"} textAnchor={end ? "end" : "start"} className="fill-fg font-medium">
                  {b.label}
                  {b.h > 30 ? (
                    <tspan x={end ? b.x - 8 : b.x + bar + 8} dy="1.300em" className="fill-muted-foreground font-normal tabular-nums">
                      {format(size(id))}
                    </tspan>
                  ) : (
                    <tspan className="fill-muted-foreground font-normal tabular-nums"> {format(size(id))}</tspan>
                  )}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Numbers caption={title} head={["From", "To", "How much"]} rows={links.map((l) => [place(l.from).label, place(l.to).label, format(l.value)])} />
    </figure>
  );
}
