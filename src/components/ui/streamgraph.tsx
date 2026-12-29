"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hue, useWidth, curve, Tip, Legend, Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface StreamgraphProps {
  /** Up to four streams with the same number of steps. */
  streams: { label: string; values: number[] }[];
  steps: string[];
  title: string;
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

/** The river gets wider when there is more of everything. Point to read one moment. */
export function Streamgraph({ streams, steps, title, format = String, height = 210, className }: StreamgraphProps) {
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [at, setAt] = React.useState<{ i: number; k: number } | null>(null);
  const sums = steps.map((_, i) => streams.reduce((n, s) => n + (s.values[i] ?? 0), 0));
  const top = Math.max(...sums, 1);
  const x = (i: number) => (i / (steps.length - 1)) * width;
  // Each stream lies on the one before, and the whole pile is centred.
  const edges = streams.map((_, k) =>
    steps.map((_s, i) => {
      const under = streams.slice(0, k).reduce((n, s) => n + (s.values[i] ?? 0), 0);
      const start = (top - sums[i]!) / 2 + under;
      return [(start / top) * height, ((start + (streams[k]!.values[i] ?? 0)) / top) * height] as const;
    }),
  );
  const every = Math.ceil((steps.length * 46) / width);
  return (
    <figure data-slot="streamgraph" className={cn("m-0 w-full text-xs", className)}>
      <Legend className="mb-4" items={streams.map((s, k) => ({ label: s.label, color: hue(k) }))} />
      <div
        ref={ref}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const i = Math.round(((e.clientX - box.left) / box.width) * (steps.length - 1));
          const y = ((e.clientY - box.top) / box.height) * (height + 24);
          const k = edges.findIndex((line) => y >= (line[i]?.[0] ?? 0) && y <= (line[i]?.[1] ?? 0));
          setAt(i < 0 || i >= steps.length ? null : { i, k });
        }}
        onPointerLeave={() => setAt(null)}
        className="relative"
      >
        <motion.svg
          width={width}
          height={height + 24}
          aria-hidden="true"
          initial={reduced ? false : { clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 1, ease: [0.2, 0, 0, 1] }}
          className="block max-w-full"
        >
          {edges.map((line, k) => (
            <path
              key={streams[k]!.label}
              d={`${curve(line.map((p, i) => [x(i), p[0]] as const))}${curve([...line].map((p, i) => [x(i), p[1]] as const).reverse(), false)}Z`}
              fill={hue(k)}
              stroke="var(--bg)"
              strokeWidth="1.500"
              opacity={at && at.k >= 0 && at.k !== k ? 0.3 : 1}
              className="transition-opacity duration-150"
            />
          ))}
          {at ? <line x1={x(at.i)} x2={x(at.i)} y1={edges[0]?.[at.i]?.[0]} y2={edges.at(-1)?.[at.i]?.[1]} stroke="var(--bg)" strokeWidth="1.500" /> : null}
          {steps.map((s, i) =>
            i % every === 0 ? (
              <text key={s} x={x(i)} y={height + 20} textAnchor={i === 0 ? "start" : i === steps.length - 1 ? "end" : "middle"} className="fill-muted-foreground">
                {s}
              </text>
            ) : null,
          )}
        </motion.svg>
        <Tip open={at !== null} x={(at?.i ?? 0) / (steps.length - 1)} y={edges[0]?.[at?.i ?? 0]?.[0] ?? 0}>
          <span className="mb-1 block text-muted-foreground">{steps[at?.i ?? 0]}</span>
          {streams.map((s, k) => (
            <span key={s.label} className={cn("flex items-center gap-2", at && at.k === k && "text-fg")}>
              <span className="size-2 rounded-[2px]" style={{ background: hue(k) }} />
              <b className="font-semibold text-fg">{format(s.values[at?.i ?? 0] ?? 0)}</b> {s.label}
            </span>
          ))}
        </Tip>
      </div>
      <Numbers caption={title} head={["", ...streams.map((s) => s.label)]} rows={steps.map((s, i) => [s, ...streams.map((t) => format(t.values[i] ?? 0))])} />
    </figure>
  );
}
