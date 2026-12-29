"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";

import { settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RulerSliderProps {
  value: number;
  onValueChange: (value: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the number. */
  unit?: string;
  /** Steps between two long lines. */
  every?: number;
  className?: string;
}

const GAP = 10;

/** The needle stays and the ruler moves. Let go while it is moving and it glides to a line. */
export function RulerSlider({ value, onValueChange, label, min = 0, max = 100, step = 1, unit, every = 10, className }: RulerSliderProps) {
  const reduced = useReducedMotion();
  const count = Math.round((max - min) / step);
  const at = (v: number) => -((v - min) / step) * GAP;
  const x = useMotionValue(at(value));
  const held = React.useRef(false);
  const last = React.useRef(value);
  const digits = String(step).split(".")[1]?.length ?? 0;

  useMotionValueEvent(x, "change", (now) => {
    const i = Math.min(count, Math.max(0, Math.round(-now / GAP)));
    const next = Number((min + i * step).toFixed(digits));
    if (next === last.current) return;
    last.current = next;
    onValueChange(next);
  });
  React.useEffect(() => {
    if (value === last.current) return;
    last.current = value;
    x.set(-((value - min) / step) * GAP);
  }, [min, step, value, x]);

  const go = (v: number) => {
    const to = at(Math.min(max, Math.max(min, v)));
    if (reduced) x.set(to);
    else animate(x, to, settle);
  };

  return (
    <div data-slot="ruler-slider" className={cn("flex w-full flex-col items-center text-fg", className)}>
      <output className="flex items-baseline gap-1 text-4xl font-semibold tracking-tight tabular-nums">
        {value.toFixed(digits)}
        {unit ? <span className="text-base font-medium text-muted-foreground">{unit}</span> : null}
      </output>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={unit ? `${value} ${unit}` : undefined}
        onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: every, PageDown: -every }[e.key];
          if (by) go(value + by * step);
          else if (e.key === "Home") go(min);
          else if (e.key === "End") go(max);
          else return;
          e.preventDefault();
        }}
        className="relative mt-3 h-18 w-full cursor-grab touch-pan-y overflow-hidden rounded-2xl outline-none [mask-image:linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent)] focus-visible:bg-accent active:cursor-grabbing"
      >
        <motion.div
          drag="x"
          dragConstraints={{ left: -count * GAP, right: 0 }}
          dragElastic={0.12}
          dragTransition={{ power: 0.25, timeConstant: 180, modifyTarget: (to) => Math.min(0, Math.max(-count * GAP, Math.round(to / GAP) * GAP)) }}
          onDragStart={() => {
            held.current = true;
          }}
          style={{ x, width: count * GAP, backgroundSize: `${GAP}px 100%` }}
          className="absolute inset-y-0 left-1/2"
        >
          {Array.from({ length: count + 1 }, (_, i) => {
            const long = i % every === 0;
            return (
              <span key={i} className="absolute top-3 flex w-0 flex-col items-center gap-2" style={{ left: i * GAP }}>
                <span className={cn("w-px shrink-0 rounded-full", long ? "h-7 bg-body" : i % (every / 2) === 0 ? "h-5 bg-muted-foreground/70" : "h-4 bg-line-strong")} />
                {long ? <span className="text-[11px] text-muted-foreground tabular-nums select-none">{Number((min + i * step).toFixed(digits))}</span> : null}
              </span>
            );
          })}
        </motion.div>
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1/2 h-10 w-0.75 -translate-x-1/2 rounded-full bg-brand" />
      </div>
    </div>
  );
}
