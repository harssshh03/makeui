"use client";

import * as React from "react";
import { motion } from "motion/react";

import { hue, Numbers } from "@/components/ui/chart-kit";
import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DonutChartProps {
  /** Up to four parts. Put the rest together in the last one. */
  parts: { label: string; value: number }[];
  title: string;
  format?: (value: number) => string;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

/** The hole in the middle is where the number goes. Point at a part, or at its name. */
export function DonutChart({ parts, title, format = String, size = 184, className }: DonutChartProps) {
  const spring = useSettle();
  const [over, setOver] = React.useState<number | null>(null);
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  const seen = over === null ? undefined : parts[over];
  const arcs = parts.map((p, i) => ({ ...p, share: p.value / total, start: parts.slice(0, i).reduce((n, q) => n + q.value, 0) / total }));
  return (
    <figure data-slot="donut-chart" className={cn("m-0 flex w-full flex-wrap items-center justify-center gap-x-8 gap-y-5 text-sm text-fg", className)}>
      <div className="relative" style={{ width: size, height: size }} onPointerLeave={() => setOver(null)}>
        <svg viewBox="-50 -50 100 100" aria-hidden="true" className="size-full -rotate-90 overflow-visible">
          {arcs.map((a, i) => (
            <motion.circle
              key={a.label}
              r="41"
              fill="none"
              stroke={hue(i)}
              pathLength={1}
              strokeDasharray={`${Math.max(0, a.share - 0.008)} 1`}
              onPointerEnter={() => setOver(i)}
              initial={{ strokeDashoffset: 0.2 - a.start, opacity: 0 }}
              animate={{ strokeDashoffset: -a.start - 0.004, strokeWidth: over === i ? 17 : 13, opacity: over === null || over === i ? 1 : 0.35 }}
              transition={spring}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <span>
            <span className="block text-2xl font-semibold tracking-tight tabular-nums">{format(seen?.value ?? total)}</span>
            <span className="block text-[13px] text-muted-foreground">{seen ? `${Math.round((seen.value / total) * 100)}% ${seen.label.toLowerCase()}` : title}</span>
          </span>
        </div>
      </div>
      <ul className="m-0 flex min-w-36 list-none flex-col p-0">
        {arcs.map((a, i) => (
          <li key={a.label}>
            <button
              type="button"
              onPointerEnter={() => setOver(i)}
              onPointerLeave={() => setOver(null)}
              onFocus={() => setOver(i)}
              onBlur={() => setOver(null)}
              className="flex h-9 w-full cursor-default items-center gap-2.5 rounded-[10px] border-0 bg-transparent px-2.5 text-left text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
            >
              <span className="size-2.5 rounded-[3px]" style={{ background: hue(i) }} />
              <span className="flex-1">{a.label}</span>
              <span className="pl-4 text-muted-foreground tabular-nums">{Math.round(a.share * 100)}%</span>
            </button>
          </li>
        ))}
      </ul>
      <Numbers caption={title} head={["", title]} rows={parts.map((p) => [p.label, format(p.value)])} />
    </figure>
  );
}
