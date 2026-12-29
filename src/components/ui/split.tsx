"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SplitProps {
  children: string;
  /** How far letters fly, in pixels. */
  spread?: number;
  className?: string;
}

/** Always the same mess for the same word, so it can fly apart and come home again. */
const spot = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) * 2;

/** Point at it, or press it, and the letters let go of each other. */
export function Split({ children, spread = 34, className }: SplitProps) {
  const reduced = useReducedMotion();
  const [apart, setApart] = React.useState(false);
  let n = 0;
  return (
    <button
      type="button"
      data-slot="split"
      aria-label={children}
      onPointerEnter={(e) => e.pointerType === "mouse" && setApart(true)}
      onPointerLeave={() => setApart(false)}
      onClick={() => setApart(!apart)}
      className={cn(
        "cursor-pointer touch-manipulation border-0 bg-transparent p-6 text-5xl leading-none font-semibold tracking-[-0.045em] text-fg outline-none select-none focus-visible:text-brand-text",
        className,
      )}
    >
      {children.split(" ").map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {w ? "\u00a0" : null}
          {[...word].map((letter) => {
            const i = n++;
            return (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={false}
                animate={apart && !reduced ? { x: spot(i, 1) * spread * 0.6, y: spot(i, 2) * spread, rotate: spot(i, 3) * 32 } : { x: 0, y: 0, rotate: 0 }}
                transition={reduced ? still : { type: "spring", stiffness: 260, damping: apart ? 14 : 20, mass: 0.7 + Math.abs(spot(i, 4)) * 0.3 }}
                className="inline-block"
              >
                {letter}
              </motion.span>
            );
          })}
        </span>
      ))}
    </button>
  );
}
