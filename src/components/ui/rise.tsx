"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export interface RiseProps {
  /** Each child gets its turn. */
  children: React.ReactNode;
  /** Seconds between one and the next. */
  gap?: number;
  /** Pixels each one travels. */
  from?: number;
  /** Seconds before the first one. */
  delay?: number;
  /** Comes in again every time it scrolls into view. */
  again?: boolean;
  /** Classes for the box around each child. */
  itemClassName?: string;
  className?: string;
}

/** Wrap a list in it. The children come up one by one when they reach the screen. */
export function Rise({ children, gap = 0.07, from = 18, delay = 0, again = false, itemClassName, className }: RiseProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      data-slot="rise"
      initial="out"
      whileInView="in"
      viewport={{ once: !again, amount: 0.2 }}
      transition={{ staggerChildren: reduced ? 0 : gap, delayChildren: delay }}
      className={className}
    >
      {React.Children.map(children, (child) =>
        child === null || child === undefined || typeof child === "boolean" ? null : (
          <motion.div
            variants={{
              out: { opacity: 0, y: reduced ? 0 : from, filter: reduced ? "blur(0px)" : "blur(5px)" },
              in: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: reduced ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] } },
            }}
            className={itemClassName}
          >
            {child}
          </motion.div>
        ),
      )}
    </motion.div>
  );
}
