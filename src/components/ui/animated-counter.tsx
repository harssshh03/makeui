"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SPRING = { type: "spring", stiffness: 260, damping: 28, mass: 0.8 } as const;

export interface AnimatedCounterProps {
  value: number;
  /** Any Intl.NumberFormat options: currency, percent, decimals. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  className?: string;
}

function Digit({ digit, reduced }: { digit: number; reduced: boolean | null }) {
  return (
    <span className="relative block h-[1em] w-[1ch] overflow-hidden">
      <motion.span
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={reduced ? { duration: 0 } : SPRING}
        className="absolute inset-x-0 top-0 flex flex-col"
      >
        {DIGITS.map((n) => (
          <span key={n} className="flex h-[1em] items-center justify-center leading-none">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** A number whose digits roll like an odometer when it changes. */
export function AnimatedCounter({
  value,
  format,
  locale = "en-US",
  className,
}: AnimatedCounterProps) {
  const reduced = useReducedMotion();
  const text = new Intl.NumberFormat(locale, format).format(value);
  const chars = Array.from(text);

  return (
    <span
      data-slot="animated-counter"
      className={cn("inline-flex items-center leading-none tabular-nums", className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {chars.map((char, i) => {
            // Count places from the right, so ones stay ones when a digit is added.
            const key = `${chars.length - i}-${/\d/.test(char) ? "digit" : char}`;
            return (
              <motion.span
                key={key}
                layout={reduced ? false : "position"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduced ? { duration: 0 } : SPRING}
                className="block h-[1em] leading-none"
              >
                {/\d/.test(char) ? <Digit digit={Number(char)} reduced={reduced} /> : char}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </span>
    </span>
  );
}
