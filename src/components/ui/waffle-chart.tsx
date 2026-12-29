"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hue } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface WaffleChartProps {
  /** Up to four parts that add up to a hundred, or less. */
  parts: { label: string; value: number }[];
  title: string;
  /** Width of the grid in pixels. */
  size?: number;
  className?: string;
}

/** One square is one in a hundred. Easier to feel than a slice of a pie. */
export function WaffleChart({ parts, title, size = 200, className }: WaffleChartProps) {
  const reduced = useReducedMotion();
  const [over, setOver] = React.useState<number | null>(null);
  const owner = Array.from({ length: 100 }, (_, i) => {
    let end = 0;
    return parts.findIndex((p) => i < (end += p.value));
  });
  return (
    <figure data-slot="waffle-chart" className={cn("m-0 flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-5 text-sm text-fg", className)}>
      <div role="img" aria-label={`${title}: ${parts.map((p) => `${p.value} percent ${p.label.toLowerCase()}`).join(", ")}`} onPointerLeave={() => setOver(null)} className="grid grid-cols-10 gap-1" style={{ width: size }}>
        {Array.from({ length: 100 }, (_, cell) => {
          // Fill from the bottom left, row by row, the way a glass fills.
          const i = (9 - Math.floor(cell / 10)) * 10 + (cell % 10);
          const who = owner[i] ?? -1;
          return (
            <motion.span
              key={cell}
              onPointerEnter={() => setOver(who < 0 ? null : who)}
              initial={reduced ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: over !== null && over !== who ? 0.25 : 1 }}
              transition={{ scale: { type: "spring", duration: 0.4, bounce: 0.3, delay: i * 0.006 }, opacity: { duration: 0.15, delay: over === null ? 0 : 0 } }}
              className="aspect-square rounded-[4px]"
              style={{ background: who < 0 ? "var(--accent)" : hue(who) }}
            />
          );
        })}
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {parts.map((p, i) => (
          <li key={p.label} onPointerEnter={() => setOver(i)} onPointerLeave={() => setOver(null)} className={cn("transition-opacity", over !== null && over !== i && "opacity-45")}>
            <span className="block text-2xl leading-none font-semibold tracking-tight tabular-nums">{p.value}</span>
            <span className="mt-1 flex items-center gap-2 text-[13px] text-muted-foreground">
              <span className="size-2.5 rounded-[3px]" style={{ background: hue(i) }} />
              {p.label}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
