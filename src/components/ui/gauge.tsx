"use client";

import { useReducedMotion } from "motion/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  /** Where it should be, from and to. */
  good?: [number, number];
  label: string;
  /** Shown after the number. */
  unit?: string;
  size?: number;
  className?: string;
}

const START = -120;
const SWEEP = 240;

/** The green stretch is where it should be. The words say it too. */
export function Gauge({ value, min = 0, max = 100, good, label, unit, size = 208, className }: GaugeProps) {
  const reduced = useReducedMotion();
  const share = (v: number) => (Math.min(max, Math.max(min, v)) - min) / (max - min);
  const ok = !good || (value >= good[0] && value <= good[1]);
  const at = (part: number, r: number) => {
    const a = ((START + part * SWEEP - 90) * Math.PI) / 180;
    return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  };
  const arc = (a: number, b: number, r: number) => `M${at(a, r)}A${r} ${r} 0 ${(b - a) * SWEEP > 180 ? 1 : 0} 1 ${at(b, r)}`;
  return (
    <figure
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value}${unit ? ` ${unit}` : ""}, ${ok ? "as it should be" : value < (good?.[0] ?? min) ? "too low" : "too high"}`}
      data-slot="gauge"
      className={cn("relative m-0 text-fg", className)}
      style={{ width: size, height: size * 0.84 }}
    >
      <svg viewBox="-50 -50 100 84" aria-hidden="true" className="size-full overflow-visible">
        <path d={arc(0, 1, 42)} fill="none" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round" />
        {good ? <path d={arc(share(good[0]), share(good[1]), 42)} fill="none" stroke="var(--success)" strokeOpacity="0.4" strokeWidth="9" /> : null}
        {Array.from({ length: 25 }, (_, i) => (
          <path key={i} d={`M${at(i / 24, 33)}L${at(i / 24, i % 6 ? 31 : 29)}`} stroke={i % 6 ? "var(--line-strong)" : "var(--muted)"} strokeWidth="1" strokeLinecap="round" />
        ))}
        <g style={{ transform: `rotate(${START + share(value) * SWEEP}deg)`, transition: reduced ? "none" : "transform 600ms cubic-bezier(.3,1.35,.5,1)" }}>
          <rect x="-1.75" y="-48.5" width="3.5" height="13" rx="1.75" fill="var(--fg)" />
        </g>
      </svg>
      <figcaption className="absolute inset-x-0 top-[34%] text-center">
        <span className="block text-4xl font-semibold tracking-tight tabular-nums">
          {value}
          {unit ? <span className="ml-0.5 text-lg font-medium text-muted-foreground">{unit}</span> : null}
        </span>
        <span className="mt-0.5 block text-[13px] text-muted-foreground">{label}</span>
      </figcaption>
      <span className={cn("absolute inset-x-0 bottom-0 text-center text-[13px] font-medium", ok ? "text-success" : "text-destructive")}>
        <Swap id={ok ? "ok" : "off"}>{ok ? "As it should be" : value < (good?.[0] ?? min) ? "Too low" : "Too high"}</Swap>
      </span>
    </figure>
  );
}
