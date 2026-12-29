"use client";

import * as React from "react";

import { useWidth, curve, ticks, Tip } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface BrushChartProps {
  values: number[];
  /** Name of a step, by its position. */
  name: (index: number) => string;
  title: string;
  format?: (value: number) => string;
  /** First and last step in the big chart. */
  range: [number, number];
  onRangeChange: (range: [number, number]) => void;
  className?: string;
}

/** Drag the window to move it, its edges to zoom, or the empty part to draw a new one. */
export function BrushChart({ values, name, title, format = String, range, onRangeChange, className }: BrushChartProps) {
  const id = React.useId();
  const [ref, width] = useWidth();
  const [at, setAt] = React.useState<number | null>(null);
  const [grip, setGrip] = React.useState<{ kind: "move" | "from" | "to"; x: number; range: [number, number] } | null>(null);
  const last = values.length - 1;
  const [from, to] = range;
  const big = 150;
  const small = 44;
  const part = values.slice(from, to + 1);
  const lines = ticks(Math.max(...part), 3);
  const top = lines.at(-1) || 1;
  const all = Math.max(...values);
  const bx = (i: number) => ((i - from) / Math.max(1, to - from)) * width;
  const by = (v: number) => 6 + (1 - v / top) * (big - 6);
  const sx = (i: number) => (i / last) * width;
  const line = curve(part.map((v, i) => [bx(from + i), by(v)] as const));
  const mini = curve(values.map((v, i) => [sx(i), 4 + (1 - v / all) * (small - 8)] as const));
  const where = (e: React.PointerEvent<HTMLElement>, box = e.currentTarget.getBoundingClientRect()) => Math.min(last, Math.max(0, ((e.clientX - box.left) / box.width) * last));

  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (!grip) return;
    const by2 = Math.round(where(e) - grip.x);
    const [a, b] = grip.range;
    if (grip.kind === "move") {
      const shift = Math.min(last - b, Math.max(-a, by2));
      onRangeChange([a + shift, b + shift]);
    } else if (grip.kind === "from") onRangeChange([Math.max(0, Math.min(b - 6, a + by2)), b]);
    else onRangeChange([a, Math.min(last, Math.max(a + 6, b + by2))]);
  };

  return (
    <figure data-slot="brush-chart" className={cn("m-0 w-full text-xs text-muted-foreground", className)}>
      <div
        ref={ref}
        role="img"
        aria-label={`${title}, ${name(from)} to ${name(to)}, from ${format(part[0] ?? 0)} to ${format(part.at(-1) ?? 0)}`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setAt(Math.round(from + ((e.clientX - box.left) / box.width) * (to - from)));
        }}
        onPointerLeave={() => setAt(null)}
        className="relative"
      >
        <svg width={width} height={big + 22} aria-hidden="true" className="block max-w-full overflow-visible">
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="var(--chart-1)" stopOpacity="0.24" />
            <stop offset="1" stopColor="var(--chart-1)" stopOpacity="0" />
          </linearGradient>
          {lines.map((v) => (
            <g key={v}>
              <line x2={width} y1={by(v)} y2={by(v)} stroke="var(--line)" />
              <text y={by(v) - 5} className="fill-muted-foreground tabular-nums">
                {v ? format(v) : ""}
              </text>
            </g>
          ))}
          <path d={`${line}L${width} ${big}L0 ${big}Z`} fill={`url(#${id})`} />
          <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth="2" strokeLinejoin="round" />
          <text y={big + 18} className="fill-muted-foreground">
            {name(from)}
          </text>
          <text x={width} y={big + 18} textAnchor="end" className="fill-muted-foreground">
            {name(to)}
          </text>
          {at !== null && at >= from && at <= to ? (
            <>
              <line x1={bx(at)} x2={bx(at)} y1={by(values[at] ?? 0)} y2={big} stroke="var(--line-strong)" />
              <circle cx={bx(at)} cy={by(values[at] ?? 0)} r="4.500" fill="var(--chart-1)" stroke="var(--bg)" strokeWidth="2" />
            </>
          ) : null}
        </svg>
        <Tip open={at !== null} x={bx(at ?? from) / width} y={by(values[at ?? from] ?? 0)}>
          <b className="font-semibold text-fg">{format(values[at ?? from] ?? 0)}</b> {name(at ?? from)}
        </Tip>
      </div>
      <div
        onPointerDown={(e) => {
          const x = where(e);
          const edge = (12 / width) * last;
          e.currentTarget.setPointerCapture(e.pointerId);
          if (Math.abs(x - from) < edge) setGrip({ kind: "from", x, range });
          else if (Math.abs(x - to) < edge) setGrip({ kind: "to", x, range });
          else if (x > from && x < to) setGrip({ kind: "move", x, range });
          else {
            const start = Math.min(last - 6, Math.max(0, Math.round(x)));
            const fresh: [number, number] = [start, start + 6];
            onRangeChange(fresh);
            setGrip({ kind: "to", x: start + 6, range: fresh });
          }
        }}
        onPointerMove={move}
        onPointerUp={() => setGrip(null)}
        onPointerCancel={() => setGrip(null)}
        className="relative mt-4 touch-none overflow-hidden rounded-xl bg-surface"
        style={{ height: small }}
      >
        <svg width={width} height={small} aria-hidden="true" className="block max-w-full">
          <path d={mini} fill="none" stroke="var(--chart-1)" strokeOpacity="0.55" strokeWidth="1.500" />
        </svg>
        <span
          role="slider"
          tabIndex={0}
          aria-label="Part to look at"
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={from}
          aria-valuetext={`${name(from)} to ${name(to)}`}
          onKeyDown={(e) => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            if (e.shiftKey) onRangeChange([from, Math.min(last, Math.max(from + 6, to + step))]);
            else if (from + step >= 0 && to + step <= last) onRangeChange([from + step, to + step]);
          }}
          className={cn("absolute inset-y-0 cursor-grab rounded-xl bg-chart-1/16 outline-none transition-colors hover:bg-chart-1/22 focus-visible:bg-chart-1/28", grip && "cursor-grabbing bg-chart-1/24")}
          style={{ left: sx(from), width: sx(to) - sx(from) }}
        >
          {(["left-1", "right-1"] as const).map((side) => (
            <span key={side} className={cn("absolute top-1/2 h-4 w-1 -translate-y-1/2 cursor-ew-resize rounded-full bg-chart-1", side)} />
          ))}
        </span>
      </div>
    </figure>
  );
}
