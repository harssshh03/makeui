"use client";

import * as React from "react";
import { motion } from "motion/react";

import { ticks, Tip, Numbers } from "@/components/ui/chart-kit";
import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface BarChartProps {
  data: { label: string; value: number }[];
  /** What is measured, for the table and screen readers. */
  title: string;
  /** Turns a number into words. */
  format?: (value: number) => string;
  /** Label of the bar in full colour while nobody points at one. */
  highlight?: string;
  /** Height of the plot in pixels. */
  height?: number;
  className?: string;
}

/** Point anywhere in the column, not only on the bar. Arrow keys work too. */
export function BarChart({ data, title, format = String, highlight, height = 180, className }: BarChartProps) {
  const spring = useSettle();
  const [over, setOver] = React.useState<number | null>(null);
  const lines = ticks(Math.max(...data.map((d) => d.value), 0), 3);
  const top = lines.at(-1) || 1;
  const on = over ?? data.findIndex((d) => d.label === highlight);
  const seen = over === null ? undefined : data[over];
  return (
    <figure data-slot="bar-chart" className={cn("m-0 w-full text-xs text-muted-foreground", className)}>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${title}. Use the arrow keys to read each bar`}
        onPointerLeave={() => setOver(null)}
        onBlur={() => setOver(null)}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          setOver((n) => (n === null ? (by > 0 ? 0 : data.length - 1) : (n + by + data.length) % data.length));
        }}
        className="relative rounded-lg outline-none focus-visible:shadow-[var(--focus-ring)]"
        style={{ height }}
      >
        {lines.map((v) => (
          <span key={v} aria-hidden="true" className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: (v / top) * height, transform: "translateY(50%)" }}>
            <span className="w-9 shrink-0 text-right tabular-nums">{format(v)}</span>
            <span className="h-px flex-1 bg-line" />
          </span>
        ))}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 left-11 flex">
          {data.map((d, i) => (
            <span key={d.label} onPointerEnter={() => setOver(i)} className="flex flex-1 items-end justify-center">
              <motion.span
                initial={{ height: 0 }}
                animate={{ height: (d.value / top) * height }}
                transition={{ ...spring, delay: over === null ? i * 0.03 : 0 }}
                className={cn("w-[62%] max-w-6 rounded-t-[4px] bg-chart-1 transition-opacity duration-150", on >= 0 && on !== i && "opacity-30")}
              />
            </span>
          ))}
        </div>
        <div className="absolute inset-y-0 right-0 left-11">
          <Tip open={seen !== undefined} x={((over ?? 0) + 0.5) / data.length} y={height - ((seen?.value ?? 0) / top) * height}>
            <b className="font-semibold text-fg">{format(seen?.value ?? 0)}</b> {seen?.label}
          </Tip>
        </div>
      </div>
      <div aria-hidden="true" className="mt-2 flex pl-11">
        {data.map((d, i) => (
          <span key={d.label} className={cn("flex-1 text-center transition-colors", i === on && "font-medium text-fg")}>
            {d.label}
          </span>
        ))}
      </div>
      <span role="status" className="sr-only">
        {seen ? `${seen.label}, ${format(seen.value)}` : ""}
      </span>
      <Numbers caption={title} head={["", title]} rows={data.map((d) => [d.label, format(d.value)])} />
    </figure>
  );
}
