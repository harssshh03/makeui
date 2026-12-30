"use client";

import * as React from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";

import { cn } from "@/lib/utils";

const STATES: Variants = {
  in: (way: number) => ({ opacity: 0, y: 6 * way }),
  on: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.2, 0, 0, 1] } },
  out: (way: number) => ({ opacity: 0, y: -6 * way, transition: { duration: 0.12, ease: "easeOut" } }),
};

/** Text that changes places with the text before it. The element around it needs `relative`. */
export function Swap({
  id,
  way = 1,
  className,
  children,
}: {
  /** A new id means new text. */
  id: string;
  /** 1 comes from below, -1 from above. */
  way?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence mode="popLayout" initial={false} custom={way}>
      <motion.span key={id} custom={way} variants={STATES} initial="in" animate="on" exit="out" className={cn("inline-block", className)}>
        {children}
      </motion.span>
    </AnimatePresence>
  );
}
