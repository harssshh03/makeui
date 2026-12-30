"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

import { cn } from "@/lib/utils";

export interface ElasticSliderProps {
  value: number;
  onValueChange: (value: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** Icons at the two ends. The one you pull toward leans out. */
  icons?: [React.ReactNode, React.ReactNode];
  className?: string;
}

/** Pull past the end and the bar stretches with you, less and less, then snaps back. */
export function ElasticSlider({ value, onValueChange, label, min = 0, max = 100, step = 1, icons, className }: ElasticSliderProps) {
  const reduced = useReducedMotion();
  const bar = React.useRef<HTMLDivElement>(null);
  const [held, setHeld] = React.useState(false);
  const pull = useMotionValue(0);
  const width = useMotionValue(1);
  const scaleX = useTransform([pull, width], ([p, w]: number[]) => 1 + Math.abs(p!) / w!);
  const scaleY = useTransform(pull, (p) => 1 - Math.min(0.3, Math.abs(p) / 160));
  const originX = useTransform(pull, (p) => (p < 0 ? 1 : 0));
  const left = useTransform(pull, (p) => Math.min(0, p));
  const right = useTransform(pull, (p) => Math.max(0, p));
  const share = (value - min) / (max - min);

  const set = (next: number) => onValueChange(Math.min(max, Math.max(min, Math.round(next / step) * step)));
  const follow = (x: number) => {
    const box = bar.current?.parentElement?.getBoundingClientRect();
    if (!box) return;
    width.set(box.width);
    set(min + ((x - box.left) / box.width) * (max - min));
    const past = x < box.left ? x - box.left : x > box.right ? x - box.right : 0;
    if (!reduced) pull.set(Math.sign(past) * 34 * (1 - Math.exp(-Math.abs(past) / 90)));
  };
  const drop = () => {
    setHeld(false);
    animate(pull, 0, { type: "spring", duration: 0.5, bounce: 0.45 });
  };

  return (
    <div data-slot="elastic-slider" className={cn("flex w-full items-center gap-3.5 text-muted-foreground", className)}>
      <motion.span style={{ x: left }}>{icons?.[0]}</motion.span>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
          follow(e.clientX);
        }}
        onPointerMove={(e) => held && follow(e.clientX)}
        onPointerUp={drop}
        onPointerCancel={drop}
        onKeyDown={(e) => {
          const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
          if (by) set(value + by);
          else if (e.key === "Home") set(min);
          else if (e.key === "End") set(max);
          else return;
          e.preventDefault();
        }}
        className="group relative flex h-10 flex-1 cursor-grab touch-none items-center outline-none active:cursor-grabbing"
      >
        <motion.div
          ref={bar}
          style={{ scaleX, scaleY, originX }}
          className={cn(
            "h-2.5 w-full overflow-hidden rounded-full bg-line-strong transition-[height] duration-200 ease-out group-hover:h-4 group-focus-visible:shadow-[var(--focus-ring)]",
            held && "h-4",
          )}
        >
          <div className="h-full bg-brand" style={{ width: `${share * 100}%` }} />
        </motion.div>
      </div>
      <motion.span style={{ x: right }}>{icons?.[1]}</motion.span>
    </div>
  );
}
