"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { motion } from "motion/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RangeHistogramSliderProps {
  /** How many there are in each equal step from min to max. */
  counts: number[];
  min: number;
  max: number;
  /** Lowest and highest value chosen. */
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  label: string;
  step?: number;
  /** Turns a number into words, such as a price. */
  format?: (value: number) => string;
  className?: string;
}

/** The bars show what is out there, so nobody picks a range with nothing in it. */
export function RangeHistogramSlider({ counts, min, max, value, onValueChange, label, step = 1, format = String, className }: RangeHistogramSliderProps) {
  const spring = useSettle();
  const top = Math.max(...counts, 1);
  const size = (max - min) / counts.length;
  const [low, high] = value;
  const total = counts.reduce((sum, n, i) => {
    const from = min + i * size;
    const covered = Math.max(0, Math.min(high, from + size) - Math.max(low, from)) / size;
    return sum + n * covered;
  }, 0);

  return (
    <BaseSlider.Root
      data-slot="range-histogram-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      minStepsBetweenValues={1}
      onValueChange={(next) => Array.isArray(next) && onValueChange([next[0] ?? low, next[1] ?? high])}
      className={cn("w-full text-sm text-fg", className)}
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <BaseSlider.Label className="font-medium">{label}</BaseSlider.Label>
        <span className="text-muted-foreground tabular-nums">{Math.round(total)} match</span>
      </div>
      <div aria-hidden="true" className="flex h-20 items-end gap-0.5 px-2.5">
        {counts.map((n, i) => {
          const mid = min + (i + 0.5) * size;
          const on = mid >= low && mid <= high;
          return (
            <motion.span
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(3, (n / top) * 100)}%` }}
              transition={{ ...spring, delay: i * 0.012 }}
              className={cn("flex-1 rounded-t-[3px] transition-colors duration-150", on ? "bg-brand" : "bg-line-strong")}
            />
          );
        })}
      </div>
      <BaseSlider.Control className="flex h-8 cursor-pointer touch-none items-center px-2.5">
        <BaseSlider.Track className="relative h-1 w-full rounded-full bg-line-strong">
          <BaseSlider.Indicator className="rounded-full bg-brand" />
          {(["Lowest", "Highest"] as const).map((name, i) => (
            <BaseSlider.Thumb
              key={name}
              index={i}
              aria-label={`${name} ${label.toLowerCase()}`}
              getAriaValueText={(_, v) => format(v)}
              className="size-5 cursor-grab rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.22)] transition-shadow outline-none has-focus-visible:shadow-[var(--focus-ring)] active:cursor-grabbing"
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
      <div className="flex justify-between px-0.5 font-medium tabular-nums">
        <span>{format(low)}</span>
        <span>{format(high)}</span>
      </div>
    </BaseSlider.Root>
  );
}
