"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface StatusDotProps {
  state: "fine" | "slow" | "down" | "asleep";
  /** Words next to the dot. Without them the state is still read out. */
  children?: React.ReactNode;
  size?: number;
  className?: string;
}

const DOTS = {
  fine: { ink: "text-success", word: "Fine" },
  slow: { ink: "text-[#e8a20c]", word: "Slow" },
  down: { ink: "text-destructive", word: "Down" },
  asleep: { ink: "text-muted-foreground", word: "Asleep" },
} as const;

/** Colour is never the only sign: slow is a half, down is a cross, asleep is hollow. */
export function StatusDot({ state, children, size = 10, className }: StatusDotProps) {
  const { ink, word } = DOTS[state];
  return (
    <span role="status" data-slot="status-dot" className={cn("inline-flex items-center gap-2.5 text-sm text-fg", className)}>
      <span className={cn("relative grid place-items-center transition-colors duration-300", ink)} style={{ width: size, height: size }}>
        {state === "fine" ? <span aria-hidden="true" className="absolute inset-0 animate-[status-ring_2.4s_ease-out_infinite] rounded-full bg-current motion-reduce:hidden" /> : null}
        <svg viewBox="0 0 10 10" aria-hidden="true" className="relative size-full overflow-visible">
          {state === "fine" ? <circle cx="5" cy="5" r="5" fill="currentColor" /> : null}
          {state === "slow" ? (
            <>
              <circle cx="5" cy="5" r="5" fill="currentColor" opacity="0.3" />
              <path d="M5 0A5 5 0 0 1 5 10Z" fill="currentColor" className="origin-center animate-spin [animation-duration:3s] motion-reduce:animate-none" />
            </>
          ) : null}
          {state === "down" ? <path d="M1.500 1.500L8.500 8.500M8.500 1.500L1.500 8.500" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /> : null}
          {state === "asleep" ? <circle cx="5" cy="5" r="3.900" fill="none" stroke="currentColor" strokeWidth="2.2" /> : null}
        </svg>
      </span>
      <style href="status-ring" precedence="low">
        {"@keyframes status-ring{0%{transform:scale(1);opacity:.45}60%,100%{transform:scale(2.6);opacity:0}}"}
      </style>
      {children ?? <span className="sr-only">{word}</span>}
    </span>
  );
}
