"use client";

import * as React from "react";
import { ArrowUpIcon } from "@phosphor-icons/react";

import { useWidth, curve } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface MetricCardProps {
  label: string;
  /** One number per step, the newest last. */
  values: number[];
  /** Name of each step, for reading one of them. */
  steps: string[];
  format?: (value: number) => string;
  /** Whether going up is good news. */
  good?: "up" | "down";
  /** What the change is compared with. */
  against?: string;
  className?: string;
}

/** Slide over the line and the big number shows that day instead. */
export function MetricCard({ label, values, steps, format = (v) => v.toLocaleString("en-US"), good = "up", against = "since the start", className }: MetricCardProps) {
  const [ref, width] = useWidth();
  const [at, setAt] = React.useState<number | null>(null);
  const height = 64;
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const spot = (v: number, i: number) => [(i / Math.max(1, values.length - 1)) * width, 6 + (1 - (v - low) / span) * (height - 12)] as const;
  const line = curve(values.map(spot));
  const now = values[at ?? values.length - 1] ?? 0;
  const first = values[0] ?? 0;
  const change = first ? ((now - first) / first) * 100 : 0;
  const fine = change === 0 || change > 0 === (good === "up");
  const [x, y] = spot(now, at ?? values.length - 1);
  return (
    <section
      data-slot="metric-card"
      aria-label={`${label}, ${format(values.at(-1) ?? 0)}`}
      className={cn("w-full overflow-hidden rounded-3xl bg-bg pt-5 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}
    >
      <div className="px-5">
        <p className="m-0 flex justify-between gap-2 text-[13px] text-muted-foreground">
          <span className="truncate">{label}</span>
          <span className="tabular-nums">{at === null ? "" : steps[at]}</span>
        </p>
        <p className="mt-1 mb-0 text-3xl leading-tight font-semibold tracking-[-0.03em] tabular-nums">{format(now)}</p>
        <p className="mt-1 mb-0 flex items-center gap-1.5 text-[13px] text-muted-foreground tabular-nums">
          <span className={cn("inline-flex items-center gap-0.5 font-medium", fine ? "text-success" : "text-destructive")}>
            <ArrowUpIcon weight="bold" className={cn("size-3 transition-transform duration-200", change < 0 && "rotate-180")} />
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="truncate">{against}</span>
        </p>
      </div>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={`${label}, day by day`}
        aria-valuemin={0}
        aria-valuemax={values.length - 1}
        aria-valuenow={at ?? values.length - 1}
        aria-valuetext={`${steps[at ?? values.length - 1]}, ${format(now)}`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setAt(Math.min(values.length - 1, Math.max(0, Math.round(((e.clientX - box.left) / box.width) * (values.length - 1)))));
        }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (by) setAt(Math.min(values.length - 1, Math.max(0, (at ?? values.length - 1) + by)));
        }}
        className="mt-3 cursor-crosshair touch-pan-y outline-none"
      >
        <svg width={width} height={height} aria-hidden="true" className="block max-w-full overflow-visible">
          <path d={`${line}L${width} ${height}L0 ${height}Z`} fill="var(--chart-1)" opacity="0.1" />
          <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth="2" strokeLinecap="round" />
          {at === null ? null : <circle cx={x} cy={y} r="5" fill="var(--chart-1)" stroke="var(--bg)" strokeWidth="2" />}
        </svg>
      </div>
    </section>
  );
}
