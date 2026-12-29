"use client";

import * as React from "react";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** The question. */
  label: string;
  /** Lay the options side by side. */
  row?: boolean;
  className?: string;
}

/** The dot rolls from the old answer to the new one. */
export function RadioGroup({ options, value, onValueChange, label, row = false, className }: RadioGroupProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  return (
    <BaseRadioGroup
      data-slot="radio-group"
      aria-labelledby={`${id}-label`}
      value={value}
      onValueChange={(next) => onValueChange(String(next))}
      className={cn("text-left text-sm text-fg", className)}
    >
      <span id={`${id}-label`} className="mb-3 block font-medium">
        {label}
      </span>
      <span className={cn("flex", row ? "flex-wrap gap-x-6 gap-y-3" : "flex-col gap-3")}>
        {options.map((option) => (
          <label key={option.value} className="group flex cursor-pointer items-center gap-2.5 select-none has-disabled:cursor-not-allowed has-disabled:opacity-45">
            <BaseRadio.Root
              value={option.value}
              disabled={option.disabled}
              className={cn(
                "relative grid size-5.5 shrink-0 cursor-[inherit] place-items-center rounded-full border-0 p-0 outline-none transition-colors duration-200 after:absolute after:-inset-2 focus-visible:shadow-[var(--focus-ring)]",
                option.value === value ? "bg-brand" : "bg-line-strong group-hover:bg-fg/20",
              )}
            >
              {option.value === value ? (
                <motion.span
                  layoutId={reduced ? undefined : `${id}-dot`}
                  transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
                  className="size-2.5 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)]"
                />
              ) : null}
            </BaseRadio.Root>
            {option.label}
          </label>
        ))}
      </span>
    </BaseRadioGroup>
  );
}
