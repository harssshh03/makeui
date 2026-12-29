"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextShimmerProps {
  children: React.ReactNode;
  /** Turn it off when the work is done and the words settle. */
  on?: boolean;
  /** Seconds for the light to cross. */
  seconds?: number;
  className?: string;
}

/** One soft light through the words. It says busy without another spinner. */
export function TextShimmer({ children, on = true, seconds = 2, className }: TextShimmerProps) {
  return (
    <span
      data-slot="text-shimmer"
      aria-busy={on}
      style={{ animationDuration: `${seconds}s` }}
      className={cn(
        "bg-[linear-gradient(105deg,var(--muted)_38%,var(--fg)_50%,var(--muted)_62%)] bg-[length:250%_100%] bg-clip-text transition-colors duration-400",
        on ? "animate-[text-shimmer_linear_infinite] text-transparent motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-muted-foreground" : "text-fg",
        className,
      )}
    >
      <style href="text-shimmer" precedence="low">
        {"@keyframes text-shimmer{from{background-position:120% 0}to{background-position:-60% 0}}"}
      </style>
      {children}
    </span>
  );
}
