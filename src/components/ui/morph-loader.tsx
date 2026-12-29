"use client";

import * as React from "react";
import { useAnimationFrame, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface MorphLoaderProps {
  /** Width and height in pixels. */
  size?: number;
  /** Seconds each shape stays. */
  every?: number;
  /** Read out to screen readers. */
  label?: string;
  className?: string;
}

const SIDES = 90;
/** How far the edge is from the middle, by angle. */
const SHAPES: ((a: number) => number)[] = [
  () => 0.9,
  (a) => 0.84 + 0.13 * Math.cos(a * 6),
  (a) => 0.78 / Math.max(Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5, 0.001) ** 0.2,
  (a) => 0.76 + 0.2 * Math.cos(a * 4),
  (a) => 0.83 + 0.13 * Math.cos(a * 3),
  (a) => 0.88 + 0.055 * Math.cos(a * 12),
];

function outline(from: (a: number) => number, to: (a: number) => number, t: number) {
  let d = "";
  for (let i = 0; i < SIDES; i++) {
    const a = (i / SIDES) * Math.PI * 2;
    const r = (from(a) * (1 - t) + to(a) * t) * 50;
    d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }
  return `${d}Z`;
}

/** One shape turning into the next. It rolls a little further each time, so it never looks stuck. */
export function MorphLoader({ size = 56, every = 0.9, label = "Loading", className }: MorphLoaderProps) {
  const reduced = useReducedMotion();
  const path = React.useRef<SVGPathElement>(null);
  useAnimationFrame((ms) => {
    if (reduced || !path.current) return;
    const at = ms / 1000 / every;
    const i = Math.floor(at);
    const part = Math.min(1, (at - i) / 0.6);
    // Goes past the shape a little and comes back.
    const t = part === 1 ? 1 : 1 - Math.exp(-6 * part) * Math.cos(part * 7);
    path.current.setAttribute("d", outline(SHAPES[i % SHAPES.length]!, SHAPES[(i + 1) % SHAPES.length]!, t));
    path.current.setAttribute("transform", `rotate(${((i + t) * 60).toFixed(1)})`);
  });
  return (
    <span role="status" data-slot="morph-loader" className={cn("inline-grid text-brand", className)}>
      <span className="sr-only">{label}</span>
      <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" className="motion-reduce:animate-pulse">
        <path ref={path} d={outline(SHAPES[1]!, SHAPES[1]!, 1)} fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
