"use client";

import * as React from "react";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";

import { cn } from "@/lib/utils";

export interface ToggleOption {
  value: string;
  /** Said by screen readers and shown when there is no icon. */
  label: string;
  icon?: React.ReactNode;
}

export interface ToggleGroupProps {
  options: ToggleOption[];
  /** Values that are pressed. */
  value: string[];
  onValueChange: (value: string[]) => void;
  label: string;
  /** Let several be pressed at once. */
  multiple?: boolean;
  className?: string;
}

/** Buttons that stay down. Neighbours that are both on join into one shape. */
export function ToggleGroup({ options, value, onValueChange, label, multiple = false, className }: ToggleGroupProps) {
  const on = options.map((o) => value.includes(o.value));
  return (
    <BaseToggleGroup
      data-slot="toggle-group"
      aria-label={label}
      multiple={multiple}
      value={value}
      onValueChange={(next) => (multiple || next.length ? onValueChange(next) : undefined)}
      className={cn("inline-flex rounded-2xl bg-bg p-1 text-sm shadow-[var(--shadow-tactile-surface)]", className)}
    >
      {options.map((option, i) => (
        <BaseToggle
          key={option.value}
          value={option.value}
          aria-label={option.icon ? option.label : undefined}
          className={cn(
            "grid h-10 min-w-10 cursor-pointer place-items-center border-0 px-2.5 font-medium outline-none transition-[background-color,color,border-radius] duration-200 ease-[cubic-bezier(.2,0,0,1)] focus-visible:bg-brand/14",
            on[i] ? "bg-brand/14 text-brand-text" : "bg-transparent text-muted-foreground hover:text-fg",
          )}
          style={{
            borderTopLeftRadius: on[i] && on[i - 1] ? 0 : 12,
            borderBottomLeftRadius: on[i] && on[i - 1] ? 0 : 12,
            borderTopRightRadius: on[i] && on[i + 1] ? 0 : 12,
            borderBottomRightRadius: on[i] && on[i + 1] ? 0 : 12,
          }}
        >
          {option.icon ?? option.label}
        </BaseToggle>
      ))}
    </BaseToggleGroup>
  );
}
