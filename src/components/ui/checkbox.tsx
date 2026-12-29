"use client";

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Some of the things below it are on. Shows a dash. */
  mixed?: boolean;
  /** Words next to the box. */
  children?: React.ReactNode;
  /** A second, quieter line. */
  note?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

/** The tick is drawn in one stroke, and turns into a dash when only some are chosen. */
export function Checkbox({ checked, onCheckedChange, mixed = false, children, note, disabled, className }: CheckboxProps) {
  const reduced = useReducedMotion();
  const on = checked || mixed;
  return (
    <label data-slot="checkbox" className={cn("group flex cursor-pointer items-start gap-3 text-left text-sm text-fg select-none has-disabled:cursor-not-allowed has-disabled:opacity-50", className)}>
      <BaseCheckbox.Root
        checked={checked}
        indeterminate={mixed}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next)}
        className={cn(
          "relative grid size-5.5 shrink-0 cursor-[inherit] place-items-center rounded-[7px] border-0 p-0 outline-none transition-[background-color,scale] duration-150 ease-out after:absolute after:-inset-2 focus-visible:shadow-[var(--focus-ring)] group-active:scale-90 motion-reduce:group-active:scale-100",
          on ? "bg-brand" : "bg-line-strong group-hover:bg-fg/20",
        )}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
          <motion.path
            initial={false}
            animate={{ d: mixed ? "M3.5 8L8 8L12.500 8" : "M3.5 8.500L6.700 11.500L12.500 5", pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
            transition={reduced ? still : { duration: 0.22, ease: [0.2, 0, 0, 1], opacity: { duration: 0.08 } }}
          />
        </svg>
      </BaseCheckbox.Root>
      {children ? (
        <span className="flex flex-col pt-0.5 leading-snug">
          <span className="font-medium">{children}</span>
          {note ? <span className="text-[13px] text-muted-foreground">{note}</span> : null}
        </span>
      ) : null}
    </label>
  );
}
