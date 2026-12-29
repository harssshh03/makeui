"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TerminalStep {
  /** What gets typed. */
  run: string;
  /** What comes back, line by line. */
  out?: string[];
}

export interface TypewriterTerminalProps {
  steps: TerminalStep[];
  /** Folder shown at the top. */
  where?: string;
  /** Lines of height to keep free. */
  rows?: number;
  className?: string;
}

/** Types at an uneven pace, waits a moment after Enter, and only starts once you can see it. */
export function TypewriterTerminal({ steps, where = "~", rows = 9, className }: TypewriterTerminalProps) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const [at, setAt] = React.useState({ step: 0, char: 0, out: 0 });
  const step = steps[at.step];
  const done = !step;
  React.useEffect(() => {
    if (!seen || !step) return;
    const typing = at.char < step.run.length;
    const printing = at.out < (step.out?.length ?? 0);
    const pause = reduced ? 0 : typing ? 38 + ((at.char * 37) % 50) : printing ? (at.out ? 130 : 420) : 700;
    const timer = setTimeout(
      () => setAt(typing ? { ...at, char: reduced ? step.run.length : at.char + 1 } : printing ? { ...at, out: at.out + 1 } : { step: at.step + 1, char: 0, out: 0 }),
      pause,
    );
    return () => clearTimeout(timer);
  }, [at, reduced, seen, step]);
  const shown = steps.slice(0, at.step + 1);
  return (
    <div
      ref={ref}
      data-slot="typewriter-terminal"
      className={cn("w-full overflow-hidden rounded-2xl bg-[#17171a] font-mono text-[13px] leading-6 text-[#e9e9ee] shadow-[var(--shadow-tactile-raised)]", className)}
    >
      <div className="flex h-11 items-center justify-between pr-1.5 pl-4 font-sans text-xs text-[#9a9aa6]">
        {where}
        <Btn size="sm" tone="quiet" aria-label="Play again" disabled={!done} onClick={() => setAt({ step: 0, char: 0, out: 0 })} className="text-[#c9c9d2] transition-opacity hover:bg-white/10 hover:text-white disabled:opacity-0">
          <ArrowCounterClockwiseIcon className="size-3.5" />
          Again
        </Btn>
      </div>
      <div role="img" aria-label={steps.map((s) => `${s.run}. ${s.out?.join(". ") ?? ""}`).join(" ")} className="overflow-x-auto px-4 pb-4 whitespace-pre [scrollbar-width:none]" style={{ height: rows * 24 + 16 }}>
        {shown.map((s, i) => {
          const now = i === at.step;
          return (
            <div key={i}>
              <div>
                <span className="text-[#8b8ff8]">› </span>
                {now ? s.run.slice(0, at.char) : s.run}
                {now && !at.out ? <span className="-mb-0.5 ml-px inline-block h-4 w-2 animate-[blink_1.1s_steps(2,jump-none)_infinite] bg-[#e9e9ee] motion-reduce:animate-none" /> : null}
              </div>
              {s.out?.slice(0, now ? at.out : undefined).map((line, k) => (
                <div key={k} className={cn("text-[#a5a5b0]", line.startsWith("✓") && "text-[#6fd3a0]")}>
                  {line}
                </div>
              ))}
            </div>
          );
        })}
        {done ? (
          <div>
            <span className="text-[#8b8ff8]">› </span>
            <span className="-mb-0.5 inline-block h-4 w-2 animate-[blink_1.1s_steps(2,jump-none)_infinite] bg-[#e9e9ee] motion-reduce:animate-none" />
          </div>
        ) : null}
      </div>
      <style href="blink" precedence="low">
        {"@keyframes blink{from{opacity:1}to{opacity:0}}"}
      </style>
    </div>
  );
}
