"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const BAR_SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

export interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: "linear" | "circular" | "segmented";
  segments?: number;
  size?: number;
  label?: string;
  showValue?: boolean;
  tone?: "blue" | "emerald" | "amber" | "graphite";
  className?: string;
}

const TONE_CLASSES = {
  blue: {
    bar: "bg-gradient-to-r from-blue-500 to-blue-600",
    stroke: "#2563eb",
  },
  emerald: {
    bar: "bg-gradient-to-r from-emerald-500 to-emerald-600",
    stroke: "#10b981",
  },
  amber: {
    bar: "bg-gradient-to-r from-amber-500 to-orange-500",
    stroke: "#f59e0b",
  },
  graphite: {
    bar: "bg-fg",
    stroke: "currentColor",
  },
} as const;

export function ProgressBar({
  value,
  max = 100,
  variant = "linear",
  segments = 10,
  size = 64,
  label,
  showValue = true,
  tone = "blue",
  className,
}: ProgressBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(max, value));
  const pct = max > 0 ? Math.round((clamped / max) * 100) : 0;
  const palette = TONE_CLASSES[tone];

  if (variant === "circular") {
    const strokeWidth = 6;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;

    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-label={label ?? "Progress"}
        className={cn("inline-flex flex-col items-center gap-1.5", className)}
      >
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--line-strong)"
              strokeWidth={strokeWidth}
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={palette.stroke}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset: offset }}
              transition={prefersReducedMotion ? { duration: 0 } : BAR_SPRING}
            />
          </svg>
          {showValue ? (
            <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-semibold text-fg tabular-nums">
              {pct}%
            </span>
          ) : null}
        </div>
        {label ? <span className="text-xs text-muted">{label}</span> : null}
      </div>
    );
  }

  if (variant === "segmented") {
    const activeCount = Math.round((pct / 100) * segments);
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-label={label ?? "Progress"}
        className={cn("w-full space-y-1.5", className)}
      >
        {label || showValue ? (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-fg">{label ?? "Progress"}</span>
            {showValue ? (
              <span className="font-mono text-muted tabular-nums">{pct}%</span>
            ) : null}
          </div>
        ) : null}
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: segments }).map((_, i) => {
            const filled = i < activeCount;
            return (
              <motion.span
                key={i}
                initial={false}
                animate={{ opacity: filled ? 1 : 0.35, scaleY: filled ? 1 : 0.85 }}
                transition={prefersReducedMotion ? { duration: 0 } : BAR_SPRING}
                className={cn(
                  "h-2.5 rounded-sm ring-1 ring-inset ring-line",
                  filled ? palette.bar : "bg-surface",
                )}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-label={label ?? "Progress"}
      className={cn("w-full space-y-1.5", className)}
    >
      {label || showValue ? (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-fg">{label ?? "Progress"}</span>
          {showValue ? (
            <span className="font-mono text-muted tabular-nums">{pct}%</span>
          ) : null}
        </div>
      ) : null}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={prefersReducedMotion ? { duration: 0 } : BAR_SPRING}
          className={cn("h-full rounded-full", palette.bar)}
        />
      </div>
    </div>
  );
}
