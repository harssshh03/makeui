"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface SlotTextProps {
  /** Shown in capitals. Change it and every letter turns until it is right. */
  text: string;
  /** Number of flaps. Longer text is cut. */
  length?: number;
  /** Milliseconds for one turn. */
  every?: number;
  className?: string;
}

const WHEEL = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-";

/** Letters go around in order, as on a real board, so near ones arrive first. */
export function SlotText({ text, length = text.length, every = 34, className }: SlotTextProps) {
  const reduced = useReducedMotion();
  const goal = text.toUpperCase().padEnd(length).slice(0, length);
  const [now, setNow] = React.useState(goal);
  const same = now === goal;
  React.useEffect(() => {
    if (same) return;
    const timer = setTimeout(
      () =>
        setNow((shown) =>
          [...goal]
            .map((want, i) => {
              const have = shown[i] ?? " ";
              if (have === want || reduced) return want;
              const next = WHEEL[(WHEEL.indexOf(have) + 1) % WHEEL.length] ?? want;
              return WHEEL.includes(want) ? next : want;
            })
            .join(""),
        ),
      every,
    );
    return () => clearTimeout(timer);
  }, [every, goal, now, reduced, same]);
  return (
    <span data-slot="slot-text" role="text" aria-label={text} className={cn("inline-flex gap-[3px] font-mono text-lg font-medium text-[#f4f1e6]", className)}>
      {[...goal].map((_, i) => (
        <span key={i} aria-hidden="true" className="relative grid h-[1.75em] w-[1.25em] place-items-center overflow-hidden rounded-[5px] bg-[#26262b] leading-none">
          <span key={now[i]} className="animate-[slot-turn_90ms_ease-out] motion-reduce:animate-none">
            {now[i] === " " ? "\u00a0" : now[i]}
          </span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/55" />
        </span>
      ))}
      <style href="slot-turn" precedence="low">
        {"@keyframes slot-turn{from{transform:scaleY(.2);opacity:.4}}"}
      </style>
    </span>
  );
}
