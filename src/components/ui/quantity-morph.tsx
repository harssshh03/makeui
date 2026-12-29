"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BagSimpleIcon, MinusIcon, PlusIcon, TrashSimpleIcon } from "@phosphor-icons/react";

import { still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface QuantityMorphProps {
  value: number;
  onValueChange: (value: number) => void;
  max?: number;
  /** What it says before anything is added. */
  label?: string;
  /** What is being added, for people who cannot see it. */
  item: string;
  className?: string;
}

/** One button until you press it. Then the same shape holds a minus, a number and a plus. */
export function QuantityMorph({ value, onValueChange, max = 9, label = "Add to bag", item, className }: QuantityMorphProps) {
  const reduced = useReducedMotion();
  const [way, setWay] = React.useState(1);
  const plus = React.useRef<HTMLButtonElement>(null);
  const add = React.useRef<HTMLButtonElement>(null);
  const set = (next: number) => {
    setWay(next > value ? 1 : -1);
    onValueChange(next);
    // Keep the keyboard where the hands are when the shape changes.
    if (!value || !next) requestAnimationFrame(() => (next ? plus : add).current?.focus({ preventScroll: true }));
  };
  const step = "grid size-10 cursor-pointer place-items-center rounded-[14px] border-0 bg-white/14 p-0 text-inherit outline-none transition-[background-color,scale,opacity] duration-150 hover:bg-white/24 focus-visible:bg-white/30 active:scale-[0.92] disabled:pointer-events-none disabled:opacity-35 dark:bg-black/8 dark:hover:bg-black/14 dark:focus-visible:bg-black/20";
  return (
    <motion.div
      data-slot="quantity-morph"
      role="group"
      aria-label={item}
      initial={false}
      animate={{ width: value ? 148 : 168 }}
      transition={reduced ? still : { type: "spring", duration: 0.45, bounce: 0.25 }}
      className={cn("relative h-12 overflow-hidden rounded-[18px] bg-fg text-[15px] font-medium text-bg", className)}
    >
      <AnimatePresence initial={false}>
        {value ? (
          <motion.div key="count" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.18 }} className="absolute inset-0 flex items-center justify-between p-1">
            <button type="button" aria-label={value === 1 ? `Take ${item} out` : "One less"} onClick={() => set(value - 1)} className={step}>
              <Swap id={value === 1 ? "bin" : "less"}>{value === 1 ? <TrashSimpleIcon weight="bold" className="size-4" /> : <MinusIcon weight="bold" className="size-4" />}</Swap>
            </button>
            <span role="status" className="relative grid h-10 w-10 place-items-center overflow-hidden tabular-nums">
              <AnimatePresence initial={false} custom={way} mode="popLayout">
                <motion.span
                  key={value}
                  custom={way}
                  variants={{ in: (d: number) => ({ y: reduced ? 0 : d * 20, opacity: 0 }), out: (d: number) => ({ y: reduced ? 0 : d * -20, opacity: 0 }) }}
                  initial="in"
                  animate={{ y: 0, opacity: 1 }}
                  exit="out"
                  transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                  className="col-start-1 row-start-1"
                >
                  {value}
                </motion.span>
              </AnimatePresence>
            </span>
            <button ref={plus} type="button" aria-label="One more" disabled={value >= max} onClick={() => set(value + 1)} className={step}>
              <PlusIcon weight="bold" className="size-4" />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="add"
            ref={add}
            type="button"
            initial={{ opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.18 }}
            onClick={() => set(1)}
            className="absolute inset-0 flex cursor-pointer items-center justify-center gap-2 rounded-[18px] border-0 bg-transparent p-0 text-inherit outline-none transition-[scale] focus-visible:shadow-[var(--focus-ring)] active:scale-[0.96]"
          >
            <BagSimpleIcon weight="bold" aria-hidden="true" className="size-4.5" />
            {label}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
