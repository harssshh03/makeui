"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, Fold, Mark, Panel, PanelHead, settle, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface OnboardingStep {
  id: string;
  title: string;
  note: string;
  /** Words on the button. */
  action: string;
}

export interface OnboardingChecklistProps {
  steps: OnboardingStep[];
  /** Ids of the finished steps. */
  done: string[];
  /** Runs when the button of a step is pressed. */
  onAction: (step: OnboardingStep) => void;
  title?: string;
  className?: string;
}

/** Only the next step is open. Finish it and the one after opens by itself. */
export function OnboardingChecklist({ steps, done, onAction, title = "Getting started", className }: OnboardingChecklistProps) {
  const [picked, setPicked] = React.useState<string | null>(null);
  const next = steps.find((s) => !done.includes(s.id));
  const open = picked && !done.includes(picked) ? picked : next?.id;
  const share = steps.length ? done.length / steps.length : 0;
  return (
    <Panel data-slot="onboarding-checklist" className={cn("max-w-84", className)}>
      <PanelHead
        title={next ? title : "All set"}
        note={next ? `${steps.length - done.length} to go` : "You know your way around now"}
        icon={
          <span className="relative grid size-10 place-items-center">
            <svg viewBox="0 0 40 40" aria-hidden="true" className="absolute inset-0 -rotate-90">
              <circle cx="20" cy="20" r="17" fill="none" stroke="var(--accent)" strokeWidth="4" />
              <motion.circle cx="20" cy="20" r="17" fill="none" stroke="var(--brand)" strokeWidth="4" strokeLinecap="round" initial={false} animate={{ pathLength: share, opacity: share ? 1 : 0 }} transition={settle} />
            </svg>
            <span className="text-[13px] font-semibold tabular-nums">
              <Swap id={done.length}>{next ? done.length : <CheckIcon weight="bold" className="size-4 text-brand" />}</Swap>
            </span>
          </span>
        }
      />
      <ol className="m-0 mt-3 flex list-none flex-col p-0">
        {steps.map((step) => {
          const ok = done.includes(step.id);
          const on = step.id === open;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-expanded={on}
                disabled={ok}
                onClick={() => setPicked(step.id)}
                className="flex h-11 w-full items-center gap-3 rounded-xl border-0 bg-transparent px-1 text-left text-sm text-fg outline-none enabled:cursor-pointer focus-visible:shadow-[var(--focus-ring)]"
              >
                <Mark state={ok ? "done" : "waiting"} />
                <span className={cn("relative font-medium transition-colors", ok && "text-muted-foreground")}>
                  {step.title}
                  <motion.span aria-hidden="true" initial={false} animate={{ scaleX: ok ? 1 : 0 }} transition={settle} className="absolute top-1/2 left-0 h-px w-full origin-left bg-muted-foreground" />
                </span>
              </button>
              <Fold open={on} className="pb-3 pl-9">
                <p className="m-0 mb-3 leading-snug text-muted-foreground">{step.note}</p>
                <Btn tone="solid" onClick={() => onAction(step)}>
                  {step.action}
                </Btn>
              </Fold>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
