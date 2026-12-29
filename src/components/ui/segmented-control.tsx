"use client";

import * as React from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Accessible name for the group. */
  label: string;
  size?: "sm" | "default";
  /** Stretch segments to fill the available width. */
  stretch?: boolean;
  className?: string;
}

/** Pick one of a few options. One tile springs between the segments. */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onValueChange,
  label,
  size = "default",
  stretch = false,
  className,
}: SegmentedControlProps<T>) {
  const reduced = useReducedMotion();
  const id = React.useId();

  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      data-slot="segmented-control"
      className={cn(
        "relative isolate max-w-full rounded-[10px] bg-accent p-[3px]",
        stretch ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Radio.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              "relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] font-medium whitespace-nowrap outline-none transition-colors select-none",
              "focus-visible:shadow-[var(--focus-ring)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45 [&_svg]:size-3.5",
              size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3 text-[13px]",
              stretch && "min-w-0 flex-1",
              active ? "text-fg" : "text-muted-foreground hover:text-fg",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`${id}-tile`}
                transition={
                  reduced ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 34 }
                }
                className="absolute inset-0 -z-10 rounded-[7px] bg-bg shadow-[var(--shadow-tactile-surface)] dark:bg-line-strong"
              />
            ) : null}
            {option.icon}
            {option.label}
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}
