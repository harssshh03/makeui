"use client";

import * as React from "react";

import { Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface ChordDiagramProps {
  names: string[];
  /** Row to column: how much the first gives to the second. */
  matrix: number[][];
  title: string;
  format?: (value: number) => string;
  size?: number;
  className?: string;
}

const PAD = 0.045;

/** Point at a name to see only its own ribbons. The wide end of a ribbon gives more. */
export function ChordDiagram({ names, matrix, title, format = String, size = 280, className }: ChordDiagramProps) {
  const [over, setOver] = React.useState<number | null>(0);
  const out = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const total = out.reduce((a, b) => a + b, 0) || 1;
  const turn = Math.PI * 2 - PAD * names.length;
  const p = (a: number, r: number) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
  const starts = out.map((_, i) => out.slice(0, i).reduce((n, v) => n + (v / total) * turn + PAD, 0));
  const piece = (i: number, j: number) => {
    const from = starts[i]! + (matrix[i]!.slice(0, j).reduce((a, b) => a + b, 0) / total) * turn;
    return [from, from + ((matrix[i]![j] ?? 0) / total) * turn] as const;
  };
  const R = 100;
  const ribbons = names.flatMap((_, i) => names.slice(i + 1).map((_n, k) => [i, i + 1 + k] as const)).filter(([i, j]) => (matrix[i]![j] ?? 0) + (matrix[j]![i] ?? 0) > 0);

  return (
    <figure data-slot="chord-diagram" className={cn("m-0 flex w-full flex-col items-center gap-3 text-xs", className)}>
      <svg viewBox="-140 -124 280 248" width={size} height={size * (248 / 280)} aria-hidden="true" className="max-w-full overflow-visible">
        {ribbons.map(([i, j]) => {
          const [a, b] = piece(i, j);
          const [c, d] = piece(j, i);
          const on = over === null || over === i || over === j;
          return (
            <path
              key={`${i}-${j}`}
              d={`M${p(a, R)}A${R} ${R} 0 0 1 ${p(b, R)}Q0 0 ${p(c, R)}A${R} ${R} 0 0 1 ${p(d, R)}Q0 0 ${p(a, R)}Z`}
              fill={on && over !== null ? "var(--chart-1)" : "var(--fg)"}
              fillOpacity={over === null ? 0.14 : on ? 0.42 : 0.05}
              className="transition-[fill-opacity,fill] duration-200"
            />
          );
        })}
        {names.map((name, i) => {
          const a = starts[i]!;
          const b = a + (out[i]! / total) * turn;
          const mid = (a + b) / 2;
          const big = b - a > Math.PI ? 1 : 0;
          const lx = Math.sin(mid) * 116;
          return (
            <g key={name} onPointerEnter={() => setOver(i)} className="cursor-default">
              <path d={`M${p(a, 92)}A92 92 0 ${big} 1 ${p(b, 92)}L${p(b, 126)}A126 126 0 ${big} 0 ${p(a, 126)}Z`} fill="transparent" />
              <path d={`M${p(a, 103)}A103 103 0 ${big} 1 ${p(b, 103)}L${p(b, 109)}A109 109 0 ${big} 0 ${p(a, 109)}Z`} fill={over === i ? "var(--chart-1)" : "color-mix(in srgb, var(--fg) 30%, transparent)"} className="transition-[fill] duration-200" />
              <text x={lx} y={-Math.cos(mid) * 118} dy="0.35em" textAnchor={Math.abs(lx) < 24 ? "middle" : lx > 0 ? "start" : "end"} className={cn("transition-colors", over === i ? "fill-fg font-semibold" : "fill-body")}>
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <p role="status" className="m-0 text-[13px] text-muted-foreground tabular-nums">
        {over === null ? title : `${names[over]} gives ${format(out[over] ?? 0)} and gets ${format(matrix.reduce((n, row) => n + (row[over] ?? 0), 0))}`}
      </p>
      <Numbers caption={title} head={["", ...names]} rows={names.map((n, i) => [n, ...matrix[i]!.map(format)])} />
    </figure>
  );
}
