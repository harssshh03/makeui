"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";

import { cn } from "@/lib/utils";

export interface LensRangeProps {
  /** The values to pass the lens over, in order. */
  values: number[];
  /** Position of the chosen value in the list. */
  index: number;
  onIndexChange: (index: number) => void;
  label: string;
  /** Turns a value into words. */
  format?: (value: number) => string;
  className?: string;
}

/** The value under the lens is big, its neighbours a little less, and the rest stay out of the way. */
export function LensRange({ values, index, onIndexChange, label, format = String, className }: LensRangeProps) {
  const reduced = useReducedMotion();
  const spot = useSpring(index, { stiffness: 420, damping: 38 });
  const [held, setHeld] = React.useState(false);
  React.useEffect(() => {
    if (reduced) spot.jump(index);
    else spot.set(index);
  }, [index, reduced, spot]);

  const seek = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const share = (e.clientX - box.left) / box.width;
    onIndexChange(Math.min(values.length - 1, Math.max(0, Math.round(share * (values.length - 1)))));
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      data-slot="lens-range"
      aria-label={label}
      aria-valuemin={values[0]}
      aria-valuemax={values.at(-1)}
      aria-valuenow={values[index]}
      aria-valuetext={format(values[index] ?? 0)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setHeld(true);
        seek(e);
      }}
      onPointerMove={(e) => held && seek(e)}
      onPointerUp={() => setHeld(false)}
      onPointerCancel={() => setHeld(false)}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        const to = e.key === "Home" ? 0 : e.key === "End" ? values.length - 1 : by ? index + by : undefined;
        if (to === undefined) return;
        e.preventDefault();
        onIndexChange(Math.min(values.length - 1, Math.max(0, to)));
      }}
      className={cn("relative h-24 w-full cursor-ew-resize touch-none rounded-3xl text-fg outline-none select-none focus-visible:shadow-[var(--focus-ring)]", className)}
    >
      {values.map((value, i) => (
        <Step key={value} at={i} spot={spot} share={i / (values.length - 1)}>
          {format(value)}
        </Step>
      ))}
    </div>
  );
}

function Step({ at, spot, share, children }: { at: number; spot: MotionValue<number>; share: number; children: React.ReactNode }) {
  const near = useTransform(spot, (s) => Math.exp(-((s - at) ** 2) / 1.6));
  const height = useTransform(near, (n) => 10 + n * 26);
  const scale = useTransform(near, (n) => 0.5 + n * 0.75);
  const words = useTransform(near, (n) => Math.max(0, (n - 0.15) / 0.85));
  const tone = useTransform(near, (n) => 0.28 + n * 0.72);
  const push = useTransform(spot, (s) => {
    const d = at - s;
    return Math.sign(d) * 22 * (1 - Math.exp(-Math.abs(d))) * Math.exp(-Math.abs(d) / 5);
  });
  return (
    <motion.span className="absolute bottom-3 flex w-0 flex-col items-center gap-2" style={{ left: `${4 + share * 92}%`, x: push }}>
      <motion.span className="origin-bottom text-2xl leading-none font-semibold tracking-tight whitespace-nowrap tabular-nums" style={{ scale, opacity: words }}>
        {children}
      </motion.span>
      <motion.span className="w-0.75 rounded-full bg-fg" style={{ height, opacity: tone }} />
    </motion.span>
  );
}
