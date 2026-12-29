"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface CountdownProps {
  /** The moment it runs to. */
  to: Date;
  /** What happens then, for screen readers. */
  label: string;
  /** Shown when the time is up. */
  children?: React.ReactNode;
  /** Leave out days or seconds when they do not matter. */
  units?: ("days" | "hours" | "minutes" | "seconds")[];
  className?: string;
}

const EACH = { days: 86400, hours: 3600, minutes: 60, seconds: 1 } as const;
const tick = (run: () => void) => {
  const timer = setInterval(run, 250);
  return () => clearInterval(timer);
};

/** Two halves per digit. The top one falls over the old number and lands on the new. */
export function Countdown({ to, label, children, units = ["days", "hours", "minutes", "seconds"], className }: CountdownProps) {
  const now = React.useSyncExternalStore(
    tick,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
  const left = now === null ? null : Math.max(0, Math.floor(to.getTime() / 1000) - now);
  if (left === 0 && children) return children;
  const parts: { unit: keyof typeof EACH; text: string }[] = [];
  let rest = left ?? 0;
  for (const unit of units) {
    const n = Math.floor(rest / EACH[unit]);
    rest -= n * EACH[unit];
    parts.push({ unit, text: String(n).padStart(2, "0") });
  }
  return (
    <div role="timer" aria-label={`${label}: ${parts.map((p) => `${Number(p.text)} ${p.unit}`).join(", ")}`} data-slot="countdown" className={cn("flex gap-3 text-fg", left === null && "opacity-0", className)}>
      {parts.map((part) => (
        <div key={part.unit} aria-hidden="true" className="flex flex-col items-center gap-2">
          <span className="flex gap-1">
            {[...part.text].map((digit, i) => (
              <Flap key={`${part.unit}${i}`} digit={digit} />
            ))}
          </span>
          <span className="text-xs text-muted-foreground">{part.unit}</span>
        </div>
      ))}
    </div>
  );
}

function Flap({ digit }: { digit: string }) {
  const reduced = useReducedMotion();
  const [pair, setPair] = React.useState({ now: digit, old: digit });
  if (pair.now !== digit) setPair({ now: digit, old: pair.now });
  const { now, old } = pair;
  const half = "absolute inset-x-0 h-1/2 overflow-hidden bg-bg text-3xl font-semibold tabular-nums backface-hidden";
  const top = cn(half, "top-0 rounded-t-[10px]");
  const low = cn(half, "bottom-0 rounded-b-[10px]");
  const num = "absolute inset-x-0 grid h-[200%] place-items-center";
  return (
    <span className="relative block h-13 w-9.5 rounded-[10px] shadow-[var(--shadow-tactile-surface)] [perspective:240px]">
      <span className={top}>
        <span className={cn(num, "top-0")}>{now}</span>
      </span>
      <span className={low}>
        <span className={cn(num, "bottom-0")}>{reduced ? now : old}</span>
      </span>
      {reduced || now === old ? null : (
        <React.Fragment key={now}>
          <motion.span initial={{ rotateX: 0 }} animate={{ rotateX: -90 }} transition={{ duration: 0.2, ease: [0.6, 0, 1, 0.8] }} className={cn(top, "origin-bottom")}>
            <span className={cn(num, "top-0")}>{old}</span>
          </motion.span>
          <motion.span initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ delay: 0.2, type: "spring", duration: 0.35, bounce: 0.35 }} className={cn(low, "origin-top")}>
            <span className={cn(num, "bottom-0")}>{now}</span>
          </motion.span>
        </React.Fragment>
      )}
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ground/80 dark:bg-black/50" />
    </span>
  );
}
