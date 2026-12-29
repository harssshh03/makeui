"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Chip {
  value: string;
  label: string;
  /** How many there are. */
  count?: number;
}

export interface ChipGroupProps {
  chips: Chip[];
  /** Values that are on. */
  value: string[];
  onValueChange: (value: string[]) => void;
  label: string;
  className?: string;
}

/** Chosen chips move to the front, so you always see what is on. */
export function ChipGroup({ chips, value, onValueChange, label, className }: ChipGroupProps) {
  const spring = useSettle();
  const order = [...value.map((v) => chips.find((c) => c.value === v)).filter((c) => c !== undefined), ...chips.filter((c) => !value.includes(c.value))];
  return (
    <div role="group" aria-label={label} data-slot="chip-group" className={cn("flex flex-wrap gap-2 text-sm", className)}>
      {order.map((chip) => {
        const on = value.includes(chip.value);
        return (
          <motion.button
            key={chip.value}
            type="button"
            layout
            transition={spring}
            aria-pressed={on}
            style={{ borderRadius: 999 }}
            onClick={() => onValueChange(on ? value.filter((v) => v !== chip.value) : [...value, chip.value])}
            className={cn(
              "flex h-9 cursor-pointer items-center border-0 px-3.5 font-medium outline-none transition-colors duration-150 focus-visible:shadow-[var(--focus-ring)]",
              on ? "bg-fg text-bg" : "bg-bg text-body shadow-[var(--shadow-tactile-surface)] hover:text-fg",
            )}
          >
            <motion.span layout="position" transition={spring} className="flex items-center gap-1.5">
              <AnimatePresence initial={false}>
                {on ? (
                  <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 14, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={spring} className="-ml-0.5 overflow-hidden">
                    <CheckIcon weight="bold" className="size-3.5" />
                  </motion.span>
                ) : null}
              </AnimatePresence>
              {chip.label}
              {chip.count === undefined ? null : <span className="font-normal tabular-nums opacity-60">{chip.count}</span>}
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}
