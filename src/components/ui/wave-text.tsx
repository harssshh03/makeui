"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface WaveTextProps {
  children: string;
  /** How high a letter rises, in pixels. */
  height?: number;
  /** How many letters rise together. */
  reach?: number;
  className?: string;
}

/** The letter under the pointer rises most and its neighbours follow. Slide a finger over it too. */
export function WaveText({ children, height = 16, reach = 1.8, className }: WaveTextProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState<number | null>(null);
  const letters = [...children];
  return (
    <span
      data-slot="wave-text"
      aria-label={children}
      role="text"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        setAt(((e.clientX - box.left) / box.width) * letters.length - 0.5);
      }}
      onPointerLeave={() => setAt(null)}
      className={cn("inline-flex cursor-default touch-pan-y py-5 text-4xl font-semibold tracking-[-0.03em] whitespace-pre text-fg select-none", className)}
    >
      {letters.map((letter, i) => {
        const lift = at === null || reduced ? 0 : Math.exp(-(((i - at) / reach) ** 2));
        return (
          <motion.span key={i} aria-hidden="true" animate={{ y: -lift * height, color: lift > 0.45 ? "var(--brand-text)" : "var(--fg)" }} transition={{ type: "spring", stiffness: 420, damping: 24, mass: 0.6, color: { duration: 0.15 } }} className="inline-block">
            {letter}
          </motion.span>
        );
      })}
    </span>
  );
}
