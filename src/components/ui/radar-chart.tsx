"use client";

import * as React from "react";
import { motion } from "motion/react";

import { hue, Tip, Legend, Numbers } from "@/components/ui/chart-kit";
import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RadarChartProps {
  /** Names of the qualities, clockwise from the top. At least three. */
  axes: string[];
  /** One or two shapes, each with a value from 0 to 100 per quality. */
  shapes: { label: string; values: number[] }[];
  title: string;
  size?: number;
  className?: string;
}

/** Good for the shape of a thing. For exact numbers, point at a corner. */
export function RadarChart({ axes, shapes, title, size = 260, className }: RadarChartProps) {
  const spring = useSettle();
  const [over, setOver] = React.useState<number | null>(null);
  const n = axes.length;
  const spot = (i: number, r: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  };
  const shape = (values: number[]) => `M${values.map((v, i) => spot(i, (v / 100) * 100).map((c) => c.toFixed(1)).join(" ")).join("L")}Z`;
  const round = (r: number) => shape(axes.map(() => r));
  const [tx, ty] = spot(over ?? 0, Math.max(...shapes.map((s) => s.values[over ?? 0] ?? 0)));
  return (
    <figure data-slot="radar-chart" className={cn("m-0 flex w-full flex-col items-center gap-4 text-xs text-muted-foreground", className)}>
      <div className="relative" style={{ width: size, height: size }} onPointerLeave={() => setOver(null)}>
        <svg viewBox="-130 -130 260 260" aria-hidden="true" className="size-full overflow-visible">
          {[100, 75, 50, 25].map((r, i) => (
            <path key={r} d={round(r)} fill={i % 2 ? "var(--bg)" : "var(--surface)"} />
          ))}
          {axes.map((name, i) => {
            const [x, y] = spot(i, 100);
            const [lx, ly] = spot(i, 116);
            return (
              <g key={name}>
                <line x2={x} y2={y} stroke={over === i ? "var(--muted)" : "var(--line)"} />
                <text x={lx} y={ly} dy="0.35em" fontSize="12" textAnchor={Math.abs(lx) < 8 ? "middle" : lx > 0 ? "start" : "end"} className={cn("transition-colors", over === i ? "fill-fg font-medium" : "fill-muted-foreground")}>
                  {name}
                </text>
              </g>
            );
          })}
          {shapes.map((s, k) => (
            <g key={s.label}>
              <motion.path initial={{ d: round(4), opacity: 0 }} animate={{ d: shape(s.values), opacity: 1 }} transition={{ ...spring, delay: k * 0.08 }} fill={hue(k)} fillOpacity="0.16" stroke={hue(k)} strokeWidth="2" strokeLinejoin="round" />
              {over !== null ? <circle cx={spot(over, s.values[over] ?? 0)[0]} cy={spot(over, s.values[over] ?? 0)[1]} r="5" fill={hue(k)} stroke="var(--bg)" strokeWidth="2" /> : null}
            </g>
          ))}
          {axes.map((name, i) => {
            const [ax, ay] = spot(i - 0.5, 128);
            const [bx, by] = spot(i + 0.5, 128);
            return <path key={name} d={`M0 0L${ax} ${ay}L${bx} ${by}Z`} fill="transparent" onPointerEnter={() => setOver(i)} />;
          })}
        </svg>
        <Tip open={over !== null} x={(tx + 130) / 260} y={((ty + 130) / 260) * size}>
          <span className="mb-1 block text-muted-foreground">{axes[over ?? 0]}</span>
          {shapes.map((s, k) => (
            <span key={s.label} className="flex items-center gap-2">
              <span className="size-2 rounded-[2px]" style={{ background: hue(k) }} />
              <b className="font-semibold text-fg">{s.values[over ?? 0]}</b> {s.label}
            </span>
          ))}
        </Tip>
      </div>
      {shapes.length > 1 ? <Legend items={shapes.map((s, k) => ({ label: s.label, color: hue(k) }))} /> : null}
      <Numbers caption={title} head={["", ...shapes.map((s) => s.label)]} rows={axes.map((a, i) => [a, ...shapes.map((s) => s.values[i] ?? 0)])} />
    </figure>
  );
}
