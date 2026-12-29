"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { curve } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface SparklineProps extends Omit<React.ComponentProps<"svg">, "values" | "fill"> {
  values: number[];
  /** What it shows, for screen readers. */
  label: string;
  /** Draws a tint under the line. */
  fill?: boolean;
  /** Colours it by where it ended up. */
  trend?: boolean;
}

/** Sits in a sentence or a table row. Takes the height of the text unless you say otherwise. */
export function Sparkline({ values, label, fill = false, trend = false, className, ...props }: SparklineProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const points = values.map((v, i) => [2 + (i / Math.max(1, values.length - 1)) * 92, 3 + (1 - (v - low) / span) * 18] as const);
  const d = curve(points);
  const end = points.at(-1) ?? [0, 0];
  const up = (values.at(-1) ?? 0) >= (values[0] ?? 0);
  return (
    <svg
      viewBox="0 0 100 24"
      role="img"
      aria-label={`${label}, from ${values[0]} to ${values.at(-1)}`}
      data-slot="sparkline"
      className={cn("inline-block h-[1.4em] w-[5.8em] overflow-visible align-[-0.35em]", trend ? (up ? "text-success" : "text-destructive") : "text-brand", className)}
      {...props}
    >
      {fill ? (
        <>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <path d={`${d}L${end[0]} 24L2 24Z`} fill={`url(#${id})`} />
        </>
      ) : null}
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        initial={reduced ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.2, 0, 0, 1] }}
      />
      <circle cx={end[0]} cy={end[1]} r="2.6" fill="currentColor" />
    </svg>
  );
}
