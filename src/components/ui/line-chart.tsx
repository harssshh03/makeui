"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hue, useWidth, curve, ticks, Tip, Legend, Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface LineSeries {
  label: string;
  /** One value for each step on the axis. */
  values: number[];
}

export interface LineChartProps {
  /** Up to three lines. More than that is a job for small charts next to each other. */
  series: LineSeries[];
  /** Names of the steps, such as months. */
  steps: string[];
  /** What is measured. */
  title: string;
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

/** One line follows your pointer and reads every series at that moment. */
export function LineChart({ series, steps, title, format = String, height = 200, className }: LineChartProps) {
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [at, setAt] = React.useState<number | null>(null);
  const left = 40;
  const plot = Math.max(40, width - left - 8);
  const lines = ticks(Math.max(...series.flatMap((s) => s.values)), 4);
  const top = lines.at(-1) || 1;
  const x = (i: number) => left + (i / Math.max(1, steps.length - 1)) * plot;
  const y = (v: number) => 8 + (1 - v / top) * (height - 8);
  const every = Math.ceil((steps.length * 44) / plot);
  const highest = at === null ? 0 : Math.min(...series.map((s) => y(s.values[at] ?? 0)));

  return (
    <figure data-slot="line-chart" className={cn("m-0 w-full", className)}>
      {series.length > 1 ? <Legend className="mb-4" items={series.map((s, i) => ({ label: s.label, color: hue(i) }))} /> : null}
      <div
        ref={ref}
        role="group"
        tabIndex={0}
        aria-label={`${title}. Use the arrow keys to read each step`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const part = ((e.clientX - box.left) / box.width) * width - left;
          setAt(Math.min(steps.length - 1, Math.max(0, Math.round((part / plot) * (steps.length - 1)))));
        }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          setAt((n) => (n === null ? steps.length - 1 : Math.min(steps.length - 1, Math.max(0, n + by))));
        }}
        className="relative touch-pan-y rounded-lg outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <svg width={width} height={height + 26} aria-hidden="true" className="block max-w-full overflow-visible text-xs">
          {lines.map((v) => (
            <g key={v}>
              <line x1={left} x2={width} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-muted-foreground tabular-nums">
                {format(v)}
              </text>
            </g>
          ))}
          {steps.map((s, i) =>
            i % every === 0 ? (
              <text key={s} x={x(i)} y={height + 20} textAnchor={i === 0 ? "start" : i === steps.length - 1 ? "end" : "middle"} className={cn("fill-muted-foreground", at === i && "fill-fg")}>
                {s}
              </text>
            ) : null,
          )}
          {at !== null ? <line x1={x(at)} x2={x(at)} y1={highest} y2={height} stroke="var(--line-strong)" /> : null}
          {series.map((s, i) => (
            <motion.path
              key={s.label}
              d={curve(s.values.map((v, n) => [x(n), y(v)] as const))}
              fill="none"
              stroke={hue(i)}
              strokeWidth="2"
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: [0.2, 0, 0, 1], delay: i * 0.08 }}
            />
          ))}
          {at !== null ? series.map((s, i) => <circle key={s.label} cx={x(at)} cy={y(s.values[at] ?? 0)} r="4.500" fill={hue(i)} stroke="var(--bg)" strokeWidth="2" />) : null}
        </svg>
        <Tip open={at !== null} x={x(at ?? 0) / width} y={highest}>
          <span className="mb-1 block text-muted-foreground">{steps[at ?? 0]}</span>
          {series.map((s, i) => (
            <span key={s.label} className="flex items-center gap-2">
              <span className="h-0.5 w-2.5 rounded-full" style={{ background: hue(i) }} />
              <b className="font-semibold text-fg">{format(s.values[at ?? 0] ?? 0)}</b> {s.label}
            </span>
          ))}
        </Tip>
      </div>
      <Numbers caption={title} head={["", ...series.map((s) => s.label)]} rows={steps.map((s, i) => [s, ...series.map((x2) => format(x2.values[i] ?? 0))])} />
    </figure>
  );
}
