"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { useWidth, curve } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface RidgelineProps {
  /** One hill per row. All have the same number of values. */
  rows: { label: string; values: number[] }[];
  /** Words along the bottom, spread evenly. */
  marks: string[];
  title: string;
  /** How much a hill may reach into the row above, from 0 to 1. */
  overlap?: number;
  className?: string;
}

/** Hills share one scale, so a taller hill is really more. The one you point at comes forward. */
export function Ridgeline({ rows, marks, title, overlap = 0.7, className }: RidgelineProps) {
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [over, setOver] = React.useState<number | null>(null);
  const label = 80;
  const gap = 34;
  const tall = gap * (1 + overlap);
  const top = Math.max(...rows.flatMap((r) => r.values), 1);
  const height = rows.length * gap + tall - gap;
  const plot = width - label;
  return (
    <figure aria-label={title} data-slot="ridgeline" className={cn("m-0 w-full text-xs", className)}>
      <div ref={ref} onPointerLeave={() => setOver(null)}>
        <svg width={width} height={height + 24} role="img" aria-label={`${title}. ${rows.map((r) => `${r.label} highest at ${marks[Math.round((r.values.indexOf(Math.max(...r.values)) / r.values.length) * (marks.length - 1))]}`).join(", ")}`} className="block max-w-full overflow-visible">
          {rows.map((row, i) => {
            const base = tall + i * gap;
            const line = curve(row.values.map((v, n) => [label + (n / (row.values.length - 1)) * plot, base - (v / top) * tall] as const));
            const dim = over !== null && over !== i;
            return (
              <motion.g
                key={row.label}
                onPointerEnter={() => setOver(i)}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: dim ? 0.35 : 1, y: 0 }}
                transition={{ duration: 0.35, delay: over === null ? i * 0.05 : 0, ease: [0.2, 0, 0, 1] }}
              >
                <rect x="0" y={base - gap} width={width} height={gap} fill="transparent" />
                <path d={`${line}L${width} ${base}L${label} ${base}Z`} fill="var(--bg)" />
                <path d={`${line}L${width} ${base}L${label} ${base}Z`} fill="var(--chart-1)" fillOpacity={over === i ? 0.5 : 0.24} className="transition-[fill-opacity] duration-150" />
                <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth="1.800" />
                <text x="0" y={base - 3} className={cn("transition-colors", over === i ? "fill-fg font-medium" : "fill-body")}>
                  {row.label}
                </text>
              </motion.g>
            );
          })}
          {marks.map((m, i) => (
            <text key={m} x={label + (i / (marks.length - 1)) * plot} y={height + 18} textAnchor={i === 0 ? "start" : i === marks.length - 1 ? "end" : "middle"} className="fill-muted-foreground tabular-nums">
              {m}
            </text>
          ))}
        </svg>
      </div>
    </figure>
  );
}
