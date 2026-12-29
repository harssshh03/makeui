"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { hue, useWidth, ticks, Tip, Legend, Numbers } from "@/components/ui/chart-kit";
import { cn } from "@/lib/utils";

export interface BeeswarmDot {
  label: string;
  value: number;
  /** Draws it in colour. */
  mark?: boolean;
}

export interface BeeswarmProps {
  dots: BeeswarmDot[];
  title: string;
  format?: (value: number) => string;
  /** What the coloured dots are. */
  marked?: string;
  height?: number;
  className?: string;
}

/** Every dot sits exactly at its value and only moves up or down to make room. */
export function Beeswarm({ dots, title, format = String, marked, height = 180, className }: BeeswarmProps) {
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [over, setOver] = React.useState<number | null>(null);
  const r = width < 340 ? 4 : 5.5;
  const low = Math.min(...dots.map((d) => d.value));
  const high = Math.max(...dots.map((d) => d.value));
  const step = ticks(high - low, 4)[1] ?? 1;
  const start = Math.floor(low / step) * step;
  const top = Math.ceil(high / step) * step - start || 1;
  const lines = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => start + i * step);
  const mid = (height - 24) / 2;
  const placed = React.useMemo(() => {
    const near = r * 2 + 1.5;
    const done: { x: number; y: number; dot: BeeswarmDot }[] = [];
    for (const dot of [...dots].sort((a, b) => a.value - b.value)) {
      const x = 10 + ((dot.value - start) / top) * (width - 20);
      const close = done.filter((o) => Math.abs(o.x - x) < near);
      // The places where it would just touch a neighbour, nearest to the middle first.
      const spots = [0, ...close.flatMap((o) => [o.y + Math.sqrt(near ** 2 - (o.x - x) ** 2), o.y - Math.sqrt(near ** 2 - (o.x - x) ** 2)])].sort((a, b) => Math.abs(a) - Math.abs(b));
      const y = spots.find((s) => close.every((o) => (o.x - x) ** 2 + (o.y - s) ** 2 >= near ** 2 - 0.01)) ?? 0;
      done.push({ x, y, dot });
    }
    return done;
  }, [dots, r, start, top, width]);
  const seen = over === null ? undefined : placed[over];
  const middle = [...dots].map((d) => d.value).sort((a, b) => a - b)[Math.floor(dots.length / 2)] ?? 0;
  const mx = 10 + ((middle - start) / top) * (width - 20);

  return (
    <figure data-slot="beeswarm" className={cn("m-0 w-full text-xs", className)}>
      {marked ? <Legend className="mb-2" items={[{ label: marked, color: "var(--chart-1)" }, { label: "Everyone else", color: hue(3) }]} /> : null}
      <div
        ref={ref}
        role="group"
        tabIndex={0}
        aria-label={`${title}. Use the arrow keys to read each one`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const [px, py] = [((e.clientX - box.left) / box.width) * width, ((e.clientY - box.top) / box.height) * height - mid];
          let best = -1;
          let far = 26 ** 2;
          placed.forEach((p, i) => {
            const d = (p.x - px) ** 2 + (p.y - py) ** 2;
            if (d < far) [best, far] = [i, d];
          });
          setOver(best < 0 ? null : best);
        }}
        onPointerLeave={() => setOver(null)}
        onBlur={() => setOver(null)}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          setOver((n) => Math.min(placed.length - 1, Math.max(0, (n ?? (by > 0 ? -1 : placed.length)) + by)));
        }}
        className="relative rounded-lg outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <svg width={width} height={height} aria-hidden="true" className="block max-w-full overflow-visible">
          <line x1={mx} x2={mx} y1="14" y2={height - 24} stroke="var(--line-strong)" strokeDasharray="2 4" strokeLinecap="round" />
          <text x={mx} y="8" textAnchor="middle" className="fill-muted-foreground">
            middle
          </text>
          {lines.map((v, i) => (
            <text key={v} x={10 + ((v - start) / top) * (width - 20)} y={height - 4} textAnchor={i === 0 ? "start" : i === lines.length - 1 ? "end" : "middle"} className="fill-muted-foreground tabular-nums">
              {format(v)}
            </text>
          ))}
          <g transform={`translate(0 ${mid})`}>
            {placed.map((p, i) => (
              <motion.circle
                key={p.dot.label}
                cx={p.x}
                fill={p.dot.mark ? "var(--chart-1)" : hue(3)}
                initial={reduced ? false : { cy: i % 2 ? 60 : -60, opacity: 0 }}
                animate={{ cy: p.y, opacity: 1, r: over === i ? r + 2 : r }}
                transition={{ type: "spring", duration: 0.6, bounce: 0.15, delay: over === null ? (p.x / width) * 0.35 : 0 }}
              />
            ))}
          </g>
        </svg>
        <Tip open={seen !== undefined} x={(seen?.x ?? 0) / width} y={mid + (seen?.y ?? 0)}>
          <b className="font-semibold text-fg">{format(seen?.dot.value ?? 0)}</b> {seen?.dot.label}
        </Tip>
      </div>
      <Numbers caption={title} head={["", title]} rows={placed.map((p) => [p.dot.label, format(p.dot.value)])} />
    </figure>
  );
}
