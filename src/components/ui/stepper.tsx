"use client";

import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface StepperStep {
  title: string;
  note?: string;
}

export interface StepperProps {
  steps: StepperStep[];
  /** Position of the step in hand. Equal to the number of steps when all is done. */
  step: number;
  /** Lets people go back to steps they finished. */
  onStepChange?: (step: number) => void;
  className?: string;
}

/** The line runs ahead first, then the next circle wakes up. */
export function Stepper({ steps, step, onStepChange, className }: StepperProps) {
  const spring = useSettle();
  return (
    <ol data-slot="stepper" className={cn("m-0 flex w-full list-none p-0 text-sm text-fg", className)}>
      {steps.map((s, i) => {
        const done = i < step;
        const now = i === step;
        return (
          <li key={s.title} aria-current={now ? "step" : undefined} className="relative flex flex-1 flex-col items-center px-1 text-center">
            {i ? (
              <span aria-hidden="true" className="absolute top-4 right-[calc(50%+22px)] left-[calc(-50%+22px)] h-0.75 -translate-y-1/2 overflow-hidden rounded-full bg-line-strong">
                <motion.span initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={spring} className="block size-full origin-left bg-brand" />
              </span>
            ) : null}
            <button
              type="button"
              disabled={!done || !onStepChange}
              aria-label={`${s.title}${done ? ", done" : now ? ", now" : ""}`}
              onClick={() => onStepChange?.(i)}
              className={cn(
                "grid size-8 place-items-center rounded-full border-0 p-0 text-[13px] font-semibold tabular-nums outline-none transition-[background-color,color,box-shadow] duration-250 focus-visible:shadow-[var(--focus-ring)] enabled:cursor-pointer",
                done ? "bg-brand text-white" : now ? "bg-brand/18 text-brand-text" : "bg-line-strong text-muted-foreground",
              )}
              style={{ transitionDelay: now ? "140ms" : undefined }}
            >
              <Swap id={done ? "done" : "number"}>{done ? <CheckIcon weight="bold" className="size-4" /> : i + 1}</Swap>
            </button>
            <span className={cn("mt-2.5 font-medium transition-colors", !done && !now && "text-muted-foreground")}>{s.title}</span>
            {s.note ? <span className="text-xs text-muted-foreground">{s.note}</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
