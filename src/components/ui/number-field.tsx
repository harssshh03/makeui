"use client";

import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { MinusIcon, PlusIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface NumberFieldProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Accessible name, e.g. "Quantity". */
  label: string;
  disabled?: boolean;
  className?: string;
}

const buttonClass =
  "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent text-body outline-none transition-colors hover:bg-surface hover:text-fg active:bg-accent focus-visible:shadow-[var(--focus-ring)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-35";

/** Quantity field. Type, use the arrow keys, or hold a button to run. */
export function NumberField({
  value,
  onValueChange,
  min = 0,
  max = 99,
  step = 1,
  label,
  disabled,
  className,
}: NumberFieldProps) {
  const reduced = useReducedMotion();
  const controls = useAnimationControls();
  const previous = React.useRef(value);

  React.useEffect(() => {
    const direction = Math.sign(value - previous.current);
    previous.current = value;
    if (!direction || reduced) return;
    controls.set({ y: direction * 9, opacity: 0.2 });
    void controls.start({
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 560, damping: 26 },
    });
  }, [value, controls, reduced]);

  return (
    <BaseNumberField.Root
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next);
      }}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      data-slot="number-field"
      className={cn("inline-flex data-[disabled]:opacity-50", className)}
    >
      <BaseNumberField.Group className="inline-flex items-center overflow-hidden rounded-lg bg-bg shadow-[var(--shadow-tactile-surface)]">
        <BaseNumberField.Decrement aria-label={`Decrease ${label}`} className={buttonClass}>
          <MinusIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </BaseNumberField.Decrement>
        <motion.div animate={controls} className="w-10">
          <BaseNumberField.Input
            aria-label={label}
            className="h-9 w-full border-0 bg-transparent text-center text-sm font-semibold text-fg tabular-nums outline-none focus-visible:shadow-none"
          />
        </motion.div>
        <BaseNumberField.Increment aria-label={`Increase ${label}`} className={buttonClass}>
          <PlusIcon weight="bold" className="size-3.5" aria-hidden="true" />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
