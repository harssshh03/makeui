"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface WindowRangeProps {
  /** Start and end in minutes since midnight. */
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  /** First and last minute of the day to show. */
  day?: [number, number];
  /** Times that are taken. The slot stops at their edges. */
  busy?: { from: number; to: number; label: string }[];
  /** Minutes it snaps to. */
  step?: number;
  /** Shortest slot in minutes. */
  shortest?: number;
  className?: string;
}

const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

/** Pull an edge to stretch it, or the middle to move it. It never runs over something taken. */
export function WindowRange({ value, onValueChange, day = [480, 1080], busy = [], step = 15, shortest = 30, className }: WindowRangeProps) {
  const track = React.useRef<HTMLDivElement>(null);
  const [grip, setGrip] = React.useState<{ part: "from" | "to" | "all"; x: number; at: [number, number] } | null>(null);
  const [from, to] = value;
  const total = day[1] - day[0];
  const pct = (m: number) => `${((m - day[0]) / total) * 100}%`;
  const free = (a: number, b: number) => a >= day[0] && b <= day[1] && !busy.some((x) => a < x.to && b > x.from);
  const room = (part: "from" | "to") =>
    part === "from" ? Math.max(day[0], ...busy.filter((b) => b.to <= from).map((b) => b.to)) : Math.min(day[1], ...busy.filter((b) => b.from >= to).map((b) => b.from));

  const move = (part: "from" | "to" | "all", by: number, [a, b]: [number, number] = value) => {
    const snap = (n: number) => Math.round(n / step) * step;
    if (part === "from") onValueChange([Math.max(room("from"), Math.min(b - shortest, snap(a + by))), b]);
    else if (part === "to") onValueChange([a, Math.min(room("to"), Math.max(a + shortest, snap(b + by)))]);
    else {
      const next = snap(a + by);
      if (free(next, next + b - a)) onValueChange([next, next + b - a]);
    }
  };
  const down = (part: "from" | "to" | "all") => (e: React.PointerEvent<HTMLElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setGrip({ part, x: e.clientX, at: value });
  };
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (!grip || !track.current) return;
    move(grip.part, ((e.clientX - grip.x) / track.current.clientWidth) * total, grip.at);
  };
  const up = () => setGrip(null);
  const keys = (part: "from" | "to" | "all") => (e: React.KeyboardEvent) => {
    const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    move(part, by);
  };
  const long = to - from;
  const hours = Array.from({ length: Math.floor(total / 120) + 1 }, (_, i) => day[0] + i * 120);

  return (
    <div data-slot="window-range" className={cn("w-full text-sm text-fg select-none", className)}>
      <div ref={track} className="relative h-20 rounded-[20px] bg-surface">
        {busy.map((b) => (
          <span key={b.from} style={{ left: pct(b.from), width: `${((b.to - b.from) / total) * 100}%` }} className="absolute inset-y-1.5 flex items-end overflow-hidden rounded-2xl bg-accent px-2.5 py-2">
            <span className="truncate text-xs text-muted-foreground">{b.label}</span>
          </span>
        ))}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Slot"
          aria-valuemin={day[0]}
          aria-valuemax={day[1]}
          aria-valuenow={from}
          aria-valuetext={`${clock(from)} to ${clock(to)}`}
          onPointerDown={down("all")}
          onPointerMove={drag}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={keys("all")}
          style={{ left: pct(from), width: `${(long / total) * 100}%` }}
          className={cn(
            "absolute inset-y-1.5 flex cursor-grab touch-none items-center justify-center rounded-2xl bg-brand text-white outline-none transition-[left,width,box-shadow] duration-150 ease-[cubic-bezier(.2,0,0,1)] focus-visible:shadow-[var(--focus-ring)] active:cursor-grabbing motion-reduce:transition-none",
            grip && "shadow-[0_8px_24px_-6px_color-mix(in_srgb,var(--brand)_70%,transparent)]",
          )}
        >
          <span className="pointer-events-none truncate px-4 text-[13px] font-medium tabular-nums">{long >= 60 ? `${Math.floor(long / 60)} h${long % 60 ? ` ${long % 60}` : ""}` : `${long} min`}</span>
          {(["from", "to"] as const).map((part) => (
            <span
              key={part}
              role="slider"
              tabIndex={0}
              aria-label={part === "from" ? "Start" : "End"}
              aria-valuenow={part === "from" ? from : to}
              aria-valuetext={clock(part === "from" ? from : to)}
              onPointerDown={down(part)}
              onPointerMove={drag}
              onPointerUp={up}
              onPointerCancel={up}
              onKeyDown={keys(part)}
              className={cn("group absolute inset-y-0 grid w-5 cursor-ew-resize touch-none place-items-center outline-none", part === "from" ? "left-0" : "right-0")}
            >
              <span className="h-5 w-1 rounded-full bg-white/55 transition-[height,background-color] duration-150 group-hover:h-7 group-hover:bg-white group-focus-visible:h-7 group-focus-visible:bg-white" />
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="relative mt-2 h-4 text-xs text-muted-foreground tabular-nums">
        {hours.map((h, i) => (
          <span key={h} style={{ left: pct(h) }} className={cn("absolute", i === 0 ? "" : h === day[1] ? "-translate-x-full" : "-translate-x-1/2")}>
            {Math.floor(h / 60)}
          </span>
        ))}
      </div>
    </div>
  );
}
