"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { Choice } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TimeDialProps {
  /** Minutes since midnight. */
  value: number;
  onValueChange: (value: number) => void;
  /** Minutes the long hand snaps to. */
  step?: number;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Turn the long hand past twelve and the hour goes with it, as on a real clock. */
export function TimeDial({ value, onValueChange, step = 5, size = 224, className }: TimeDialProps) {
  const reduced = useReducedMotion();
  const [held, setHeld] = React.useState<"hour" | "minute" | null>(null);
  const last = React.useRef(0);
  const hour = Math.floor(value / 60);
  const minute = value % 60;
  const wrap = (n: number) => ((n % 1440) + 1440) % 1440;
  const transition = held || reduced ? "none" : "transform 300ms cubic-bezier(.2,0,0,1)";
  // Keep turning the same way instead of running back past twelve.
  const [turns, setTurns] = React.useState({ m: minute * 6, h: ((value % 720) / 720) * 360 });
  const near = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;
  const goal = { m: near(turns.m, minute * 6), h: near(turns.h, ((value % 720) / 720) * 360) };
  if (goal.m !== turns.m || goal.h !== turns.h) setTurns(goal);

  const angle = (e: React.PointerEvent<Element>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return ((Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY) * 180) / Math.PI + 360) % 360;
  };
  const turn = (e: React.PointerEvent<Element>, hand: "hour" | "minute") => {
    const a = angle(e);
    const moved = near(0, a - last.current);
    if (hand === "minute") {
      const next = (Math.round((a / 6) / step) * step) % 60;
      const from = (last.current / 6 / step) * step;
      const over = from > 45 && next < 15 && moved > 0 ? 60 : from < 15 && next > 45 && moved < 0 ? -60 : 0;
      onValueChange(wrap(hour * 60 + next + over));
    } else {
      const h12 = Math.round(a / 30) % 12;
      const half = hour >= 12 ? 12 : 0;
      onValueChange((h12 + half) * 60 + minute);
    }
    last.current = a;
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const far = Math.hypot(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2) / (box.width / 2);
    const hand = far > 0.52 ? "minute" : "hour";
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = angle(e);
    setHeld(hand);
    turn(e, hand);
  };

  return (
    <div data-slot="time-dial" className={cn("flex flex-col items-center gap-5 text-fg", className)}>
      <div className="flex items-center gap-3">
        <span className="flex items-baseline text-4xl font-semibold tracking-tight tabular-nums">
          {(["hour", "minute"] as const).map((hand, i) => (
            <React.Fragment key={hand}>
              {i ? <span className="text-muted-foreground">:</span> : null}
              <button
                type="button"
                role="spinbutton"
                aria-label={hand === "hour" ? "Hour" : "Minute"}
                aria-valuenow={hand === "hour" ? hour : minute}
                onKeyDown={(e) => {
                  const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
                  if (!by) return;
                  e.preventDefault();
                  onValueChange(wrap(value + by * (hand === "hour" ? 60 : step)));
                }}
                className={cn("rounded-lg border-0 bg-transparent px-1 text-4xl font-semibold tracking-tight outline-none transition-colors focus-visible:bg-accent", held === hand ? "text-brand-text" : "text-fg")}
              >
                {pad(hand === "hour" ? hour : minute)}
              </button>
            </React.Fragment>
          ))}
        </span>
        <Choice
          label="Half of the day"
          value={hour < 12 ? "am" : "pm"}
          onValueChange={(half) => onValueChange(wrap(value + (half === "am" ? -720 : 720)))}
          options={[
            { value: "am", label: "Morning" },
            { value: "pm", label: "Evening" },
          ]}
        />
      </div>
      <svg
        viewBox="-100 -100 200 200"
        width={size}
        height={size}
        aria-hidden="true"
        onPointerDown={down}
        onPointerMove={(e) => held && turn(e, held)}
        onPointerUp={() => setHeld(null)}
        onPointerCancel={() => setHeld(null)}
        className="cursor-grab touch-none active:cursor-grabbing"
      >
        <circle r="99" fill="var(--surface)" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            <text key={i} x={(Math.sin(a) * 80).toFixed(2)} y={(-Math.cos(a) * 80).toFixed(2)} dominantBaseline="central" textAnchor="middle" fontSize="13" className={cn("fill-current select-none", i % 3 ? "text-muted-foreground" : "font-semibold")}>
              {i || 12}
            </text>
          );
        })}
        <g style={{ transform: `rotate(${goal.h}deg)`, transition }}>
          <rect x="-3" y="-46" width="6" height="54" rx="3" fill="var(--fg)" />
        </g>
        <g style={{ transform: `rotate(${goal.m}deg)`, transition }}>
          <rect x="-1.75" y="-68" width="3.5" height="78" rx="1.75" fill="var(--brand)" />
          <circle cy="-62" r={held === "minute" ? 9 : 7} fill="var(--brand)" className="transition-[r] duration-150" />
        </g>
        <circle r="5" fill="var(--brand)" />
        <circle r="1.8" fill="var(--bg)" />
      </svg>
    </div>
  );
}
