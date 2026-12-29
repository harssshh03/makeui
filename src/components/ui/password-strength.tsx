"use client";

import { motion } from "motion/react";

import { settle, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PasswordStrengthProps {
  /** The password as typed. It never leaves this component. */
  value: string;
  className?: string;
}

const EASY = ["password", "qwerty", "letmein", "welcome", "admin", "iloveyou", "dragon", "monkey", "football", "abc", "asdf"];
const ROWS = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** Guesses needed, as a power of ten. Runs, repeats and common words count for almost nothing. */
function guesses(text: string) {
  let low = text.toLowerCase();
  let easy = 0;
  for (const word of EASY) {
    if (!low.includes(word)) continue;
    low = low.replace(word, "");
    easy += 2;
  }
  let real = 0;
  for (let i = 0; i < low.length; i++) {
    const pair = low.slice(i - 1, i + 1);
    const run = i > 0 && (pair[0] === pair[1] || ROWS.some((r) => r.includes(pair) || [...r].reverse().join("").includes(pair)));
    real += run ? 0.25 : 1;
  }
  const pool = (/[a-z]/.test(text) ? 26 : 0) + (/[A-Z]/.test(text) ? 26 : 0) + (/\d/.test(text) ? 10 : 0) + (/[^a-z\d]/i.test(text) ? 30 : 0);
  return easy + real * Math.log10(Math.max(2, pool));
}

const TIMES: [number, string][] = [
  [0, "no time at all"],
  [1.8, "a few minutes"],
  [3.6, "a few hours"],
  [4.9, "a few days"],
  [6.4, "a few months"],
  [7.5, "years"],
  [9.5, "hundreds of years"],
  [12, "longer than we will be around"],
];

/** Says how long it would hold against a fast machine, and what would help most. */
export function PasswordStrength({ value, className }: PasswordStrengthProps) {
  // A strong rig tries about ten billion a second against a slow hash of a leaked list.
  const seconds = guesses(value) - 5;
  const words = [...TIMES].reverse().find(([least]) => seconds >= least)?.[1] ?? "no time at all";
  const level = !value ? 0 : seconds < 1.8 ? 1 : seconds < 6.4 ? 2 : seconds < 9.5 ? 3 : 4;
  const tip = !value
    ? "Three or four unrelated words work well."
    : level === 4
      ? "Good. Now write it down somewhere safe."
      : EASY.some((w) => value.toLowerCase().includes(w))
        ? "Leave out words that everyone uses."
        : value.length < 12
          ? "Longer helps more than stranger."
          : "One more word would do it.";
  const tone = ["bg-line-strong", "bg-destructive", "bg-[#e8a20c]", "bg-brand", "bg-success"][level];
  return (
    <div data-slot="password-strength" className={cn("w-full text-left text-sm", className)}>
      <div role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={level} aria-valuetext={value ? `Holds ${words}` : "Empty"} className="flex gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent">
            <motion.span initial={false} animate={{ scaleX: level >= n ? 1 : 0 }} transition={{ ...settle, delay: level >= n ? (n - 1) * 0.04 : 0 }} className={cn("block size-full origin-left rounded-full transition-colors duration-300", tone)} />
          </span>
        ))}
      </div>
      <p role="status" className="m-0 mt-3 leading-snug font-medium text-fg">
        <Swap id={value ? words : "empty"}>{value ? (level === 1 ? `Would fall in ${words}` : `Would hold for ${words}`) : "Nothing to test yet"}</Swap>
      </p>
      <p className="m-0 mt-0.5 leading-snug text-muted-foreground">
        <Swap id={tip}>{tip}</Swap>
      </p>
    </div>
  );
}
