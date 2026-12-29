"use client";

import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";

import { cn } from "@/lib/utils";

export interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  /** Fires once, when the thumb is let go. */
  onValueCommitted?: (value: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** How the number beside the label reads, e.g. (v) => `${v}%`. */
  formatValue?: (value: number) => string;
  /** Draw this many evenly spaced ticks under the track. */
  ticks?: number;
  disabled?: boolean;
  className?: string;
}

/** Slider with a live value. Arrow keys, Page Up/Down, Home and End all work. */
export function Slider({
  value,
  onValueChange,
  onValueCommitted,
  label,
  min = 0,
  max = 100,
  step = 1,
  formatValue = String,
  ticks = 0,
  disabled,
  className,
}: SliderProps) {
  return (
    <BaseSlider.Root
      value={value}
      onValueChange={(next) => onValueChange(next as number)}
      onValueCommitted={(next) => onValueCommitted?.(next as number)}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      thumbAlignment="edge"
      data-slot="slider"
      className={cn("w-full data-[disabled]:opacity-50", className)}
    >
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <BaseSlider.Label className="font-medium text-fg">{label}</BaseSlider.Label>
        <span aria-hidden="true" className="text-muted-foreground tabular-nums">
          {formatValue(value)}
        </span>
      </div>
      <BaseSlider.Control className="flex h-9 w-full cursor-pointer touch-none items-center select-none data-[disabled]:cursor-not-allowed">
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-accent">
          <BaseSlider.Indicator className="rounded-full bg-brand" />
          <BaseSlider.Thumb
            getAriaValueText={(_formatted, v) => formatValue(v)}
            className="size-5 cursor-grab rounded-full bg-white shadow-[0_1px_4px_rgb(0_0_0/0.18)] hover:scale-110 outline-none transition-[scale] duration-150 has-[:focus-visible]:shadow-[var(--focus-ring)] data-[dragging]:scale-115 data-[dragging]:cursor-grabbing motion-reduce:transition-none"
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
      {ticks > 1 ? (
        <div aria-hidden="true" className="flex justify-between px-2.5">
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} className="h-1.5 w-px bg-line-strong" />
          ))}
        </div>
      ) : null}
    </BaseSlider.Root>
  );
}
