"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ActivityHeatmapProps {
  /** One number for each day, oldest first. */
  days: number[];
  /** The date of the first number. */
  from: Date;
  /** Word for what is counted, such as walks. */
  unit: string;
  className?: string;
}

const CELL = 12;
const GAP = 3;
const TONES = ["var(--accent)", "color-mix(in srgb, var(--chart-1) 30%, var(--bg))", "color-mix(in srgb, var(--chart-1) 52%, var(--bg))", "color-mix(in srgb, var(--chart-1) 76%, var(--bg))", "var(--chart-1)"];

/** Weeks run left to right and the newest is always in view. */
export function ActivityHeatmap({ days, from, unit, className }: ActivityHeatmapProps) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const [over, setOver] = React.useState<number | null>(null);
  const [left, setLeft] = React.useState(0);
  const lead = (from.getDay() + 6) % 7;
  const top = Math.max(...days, 1);
  const weeks = Math.ceil((lead + days.length) / 7);
  const date = (i: number) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
  const level = (v: number) => (v === 0 ? 0 : Math.min(4, Math.ceil((v / top) * 4)));
  const spot = (i: number) => [Math.floor((lead + i) / 7) * (CELL + GAP), ((lead + i) % 7) * (CELL + GAP)] as const;
  const names = Array.from({ length: weeks }, (_, w) => {
    const day = date(Math.max(0, w * 7 - lead));
    const before = w ? date(Math.max(0, (w - 1) * 7 - lead)) : null;
    return w < weeks - 1 && (!before || before.getMonth() !== day.getMonth()) ? { w, name: day.toLocaleDateString("en-GB", { month: "short" }) } : null;
  }).filter((n) => n !== null);
  const width = weeks * (CELL + GAP) - GAP;
  React.useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [weeks]);

  const point = (i: number | null, el: SVGSVGElement) => {
    setOver(i === null || i < 0 || i >= days.length ? null : i);
    setLeft(el.parentElement?.scrollLeft ?? 0);
  };
  const [x, y] = spot(over ?? 0);

  return (
    <figure data-slot="activity-heatmap" className={cn("relative m-0 w-full text-xs text-muted-foreground", className)}>
      <div ref={scroller} onScroll={() => setOver(null)} className="overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
        <svg
          width={width}
          height={7 * (CELL + GAP) + 18}
          tabIndex={0}
          role="group"
          aria-label={`${unit}, ${days.length} days. Use the arrow keys to read each day`}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const col = Math.floor(((e.clientX - box.left) / box.width) * weeks);
            const row = Math.floor((((e.clientY - box.top) / box.height) * (7 * (CELL + GAP) + 18) - 18) / (CELL + GAP));
            point(row < 0 || row > 6 ? null : col * 7 + row - lead, e.currentTarget);
          }}
          onPointerLeave={() => setOver(null)}
          onBlur={() => setOver(null)}
          onKeyDown={(e) => {
            const by = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            point(Math.min(days.length - 1, Math.max(0, (over ?? days.length - 1 - by) + by)), e.currentTarget);
          }}
          className="block outline-none"
        >
          {names.map((n) => (
            <text key={n.w} x={n.w * (CELL + GAP)} y="10" className="fill-muted-foreground">
              {n.name}
            </text>
          ))}
          <g transform="translate(0 18)">
            {days.map((v, i) => {
              const [cx, cy] = spot(i);
              return <rect key={i} x={cx} y={cy} width={CELL} height={CELL} rx="3.5" fill={TONES[level(v)]} opacity={over === null || over === i ? 1 : 0.55} className="transition-opacity duration-150" />;
            })}
          </g>
        </svg>
      </div>
      <span className="pointer-events-none absolute top-0 left-0" style={{ width: 1 }}>
        {over !== null ? (
          <span className="absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-bg px-3 py-2 whitespace-nowrap text-body tabular-nums shadow-[var(--shadow-tactile-raised)] dark:bg-[#2f2f35]" style={{ left: x - left + CELL / 2, top: y + 10 }}>
            <b className="font-semibold text-fg">
              {days[over] ? days[over] : "No"} {unit}
            </b>{" "}
            {date(over).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
          </span>
        ) : null}
      </span>
      <figcaption className="mt-3 flex items-center justify-between tabular-nums">
        <span>
          {days.reduce((a, b) => a + b, 0).toLocaleString("en-US")} {unit}
        </span>
        <span className="flex items-center gap-1">
          <span className="pr-1">Less</span>
          {TONES.map((t) => (
            <span key={t} className="size-3 rounded-[3.5px]" style={{ background: t }} />
          ))}
          <span className="pl-1">More</span>
        </span>
      </figcaption>
      <span role="status" className="sr-only">
        {over === null ? "" : `${date(over).toDateString()}, ${days[over]} ${unit}`}
      </span>
    </figure>
  );
}
