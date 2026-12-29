"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hue, useWidth, Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface SlopeChartProps {
  lines: { label: string; from: number; to: number }[];
  /** Names of the two moments. */
  between: [string, string];
  title: string;
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

/** Labels that would touch step aside by themselves. Those that went up are in colour. */
export function SlopeChart({ lines, between, title, format = String, height = 260, className }: SlopeChartProps) {
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [over, setOver] = React.useState<string | null>(null);
  const all = lines.flatMap((l) => [l.from, l.to]);
  const low = Math.min(...all);
  const span = Math.max(...all) - low || 1;
  const y = (v: number) => 34 + (1 - (v - low) / span) * (height - 50);
  const side = Math.min(118, width * 0.32);
  const spread = (which: "from" | "to") => {
    const sorted = [...lines].sort((a, b) => b[which] - a[which]);
    let last = -Infinity;
    return new Map(
      sorted.map((l) => {
        last = Math.max(y(l[which]), last + 17);
        return [l.label, last] as const;
      }),
    );
  };
  const [ya, yb] = [spread("from"), spread("to")];
  return (
    <figure data-slot="slope-chart" className={cn("m-0 w-full text-[13px]", className)}>
      <div ref={ref} onPointerLeave={() => setOver(null)}>
        <svg width={width} height={height} aria-hidden="true" className="block max-w-full overflow-visible">
          <text x={side - 10} y="12" textAnchor="end" className="fill-muted-foreground text-xs">
            {between[0]}
          </text>
          <text x={width - side + 10} y="12" className="fill-muted-foreground text-xs">
            {between[1]}
          </text>
          {lines.map((l, i) => {
            const up = l.to > l.from;
            const dim = over !== null && over !== l.label;
            const ink = cn("transition-[fill] duration-150", dim ? "fill-muted-foreground/50" : "fill-fg");
            return (
              <g key={l.label} onPointerEnter={() => setOver(l.label)}>
                <line x1={side} x2={width - side} y1={y(l.from)} y2={y(l.to)} stroke="transparent" strokeWidth="18" />
                <motion.line
                  x1={side}
                  x2={width - side}
                  y1={y(l.from)}
                  y2={y(l.to)}
                  stroke={up ? "var(--chart-1)" : hue(3)}
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1, opacity: dim ? 0.2 : 1 }}
                  transition={{ pathLength: { duration: 0.7, ease: [0.2, 0, 0, 1], delay: i * 0.05 }, opacity: { duration: 0.15 } }}
                />
                {([side, width - side] as const).map((x, k) => (
                  <circle key={k} cx={x} cy={y(k ? l.to : l.from)} r="5" fill={up ? "var(--chart-1)" : hue(3)} stroke="var(--bg)" strokeWidth="2" opacity={dim ? 0.3 : 1} />
                ))}
                <text x={side - 12} y={ya.get(l.label)} dy="0.35em" textAnchor="end" className={ink}>
                  {l.label} <tspan className="font-semibold tabular-nums">{format(l.from)}</tspan>
                </text>
                <text x={width - side + 12} y={yb.get(l.label)} dy="0.35em" className={ink}>
                  <tspan className="font-semibold tabular-nums">{format(l.to)}</tspan> {over === l.label ? `${up ? "+" : "−"}${format(Math.abs(l.to - l.from))}` : l.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Numbers caption={title} head={["", ...between]} rows={lines.map((l) => [l.label, format(l.from), format(l.to)])} />
    </figure>
  );
}
