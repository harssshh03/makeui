"use client";

import { motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";

export type MorphIcon = "menu" | "close" | "plus" | "check" | "arrow" | "minus" | "down" | "pause";

export interface IconMorphProps {
  /** Which icon to show. Change it and the lines move there. */
  icon: MorphIcon;
  size?: number;
  className?: string;
}

/* Every icon is the same three lines, so any one can turn into any other. */
const LINES: Record<MorphIcon, [number, number, number, number][]> = {
  menu: [[4, 6, 20, 6], [4, 12, 20, 12], [4, 18, 20, 18]],
  close: [[6, 6, 18, 18], [12, 12, 12, 12], [6, 18, 18, 6]],
  plus: [[12, 5, 12, 19], [12, 12, 12, 12], [5, 12, 19, 12]],
  minus: [[5, 12, 19, 12], [12, 12, 12, 12], [5, 12, 19, 12]],
  check: [[4.5, 12.5, 9.5, 17.5], [9.5, 17.5, 9.5, 17.5], [9.5, 17.5, 19.5, 7]],
  arrow: [[13, 5.5, 19.5, 12], [4.5, 12, 19.5, 12], [13, 18.5, 19.5, 12]],
  down: [[5.5, 9, 12, 15.5], [12, 15.5, 12, 15.5], [18.5, 9, 12, 15.5]],
  pause: [[8.5, 5.5, 8.5, 18.5], [12, 12, 12, 12], [15.5, 5.5, 15.5, 18.5]],
};

/** One icon becoming another. The lines travel, nothing fades. */
export function IconMorph({ icon, size = 24, className }: IconMorphProps) {
  const reduced = useReducedMotion();
  return (
    <svg
      data-slot="icon-morph"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      {LINES[icon].map(([x1, y1, x2, y2], i) => (
        <motion.line
          key={i}
          initial={false}
          animate={{ x1, y1, x2, y2, opacity: x1 === x2 && y1 === y2 ? 0 : 1 }}
          transition={reduced ? still : { type: "spring", duration: 0.5, bounce: 0.22, opacity: { duration: 0.12 } }}
        />
      ))}
    </svg>
  );
}
