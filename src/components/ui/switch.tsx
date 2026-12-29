"use client";

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

export interface SwitchProps
  extends Omit<React.ComponentProps<typeof BaseSwitch.Root>, "className" | "children"> {
  /** Text beside the switch. Clicking it toggles too. */
  label?: React.ReactNode;
  /** Smaller second line under the label. */
  description?: React.ReactNode;
  className?: string;
}

/** On/off switch. The thumb squashes toward its next side while pressed. */
export function Switch({ label, description, className, ...props }: SwitchProps) {
  const control = (
    <BaseSwitch.Root
      data-slot="switch"
      className={cn(
        "group/switch relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border-0 bg-line-strong p-0.5 outline-none transition-colors duration-200",
        "data-[checked]:bg-brand focus-visible:shadow-[var(--focus-ring)]",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        !label && className,
      )}
      {...props}
    >
      <BaseSwitch.Thumb
        className={cn(
          "block h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.18)]",
          "origin-left transition-[translate,scale] duration-200 ease-[cubic-bezier(.23,1,.32,1)] data-[checked]:origin-right motion-reduce:transition-none",
          "group-active/switch:scale-x-[1.18] data-[checked]:translate-x-4 motion-reduce:group-active/switch:scale-x-100",
        )}
      />
    </BaseSwitch.Root>
  );

  if (!label) return control;

  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-fg select-none has-[[data-disabled]]:cursor-not-allowed",
        className,
      )}
    >
      {control}
      <span>
        {label}
        {description ? (
          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
