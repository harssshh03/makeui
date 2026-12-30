"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, MotionConfig, useInView, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface HowItWorksProps {
  title: string;
  /**
   * What happens, one after the other. `show` is the stage for that step.
   * Give the same `layoutId` to a `motion` element in every show, and that one thing travels from step to step.
   */
  steps: { title: string; text: string; show: React.ReactNode }[];
  /** Seconds for each step, while it plays by itself. */
  seconds?: number;
  className?: string;
}

/** It plays through once when you get there. Press a step to look at that one for as long as you like. */
export function HowItWorks({ title, steps, seconds = 3.4, className }: HowItWorksProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLElement>(null);
  const seen = useInView(box, { amount: 0.45 });
  const [at, setAt] = React.useState(0);
  const [mine, setMine] = React.useState(false);
  const last = at === steps.length - 1;
  const plays = seen && !mine && !reduced;
  React.useEffect(() => {
    if (!plays || last) return;
    const timer = setTimeout(() => setAt(at + 1), seconds * 1000);
    return () => clearTimeout(timer);
  }, [plays, last, at, seconds]);

  return (
    <section ref={box} data-slot="how-it-works" className={cn("@container w-full rounded-4xl bg-bg p-3 text-fg", className)}>
      <div className="grid gap-3 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* Narrow: title, stage, steps. Wide: the stage stands beside the other two. */}
        <div className="contents @3xl:flex @3xl:flex-col @3xl:py-9 @3xl:pr-4 @3xl:pl-7">
          <h2 className="m-0 max-w-[16ch] px-5 pt-7 pb-4 text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:p-0 @3xl:text-4xl">{title}</h2>
          <ol className="order-1 m-0 list-none px-5 py-3 @3xl:mt-auto @3xl:px-0 @3xl:pt-10 @3xl:pb-0">
            {steps.map((s, i) => {
              const on = at === i;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => {
                      setMine(true);
                      setAt(i);
                    }}
                    className="group/step flex w-full cursor-pointer gap-4 border-0 bg-transparent py-2.5 text-left text-fg outline-none focus-visible:rounded-2xl focus-visible:shadow-[var(--focus-ring)]"
                  >
                    {/* It fills while the step plays, so you know when the next one comes. */}
                    <span aria-hidden="true" className="relative w-1 shrink-0 overflow-hidden rounded-full bg-accent transition-[scale] duration-300 ease-[cubic-bezier(.3,1.6,.5,1)] group-hover/step:scale-x-160 motion-reduce:transition-none">
                      <motion.span
                        key={`${i}-${on}`}
                        initial={{ scaleY: on && plays && !last ? 0 : at > i ? 1 : 0 }}
                        animate={{ scaleY: at >= i ? 1 : 0 }}
                        transition={on && plays && !last ? { duration: seconds, ease: "linear" } : { duration: 0.3 }}
                        className="absolute inset-0 origin-top rounded-full bg-key"
                      />
                    </span>
                    <span className="min-w-0 py-0.5">
                      <span className={cn("block text-base font-semibold tracking-[-0.01em] transition-colors duration-300", !on && "text-muted-foreground group-hover/step:text-fg")}>
                        <span className="sr-only">Step {i + 1}: </span>
                        {s.title}
                      </span>
                      <span className={cn("mt-1 block text-sm leading-relaxed text-pretty transition-colors duration-300", on ? "text-body" : "text-muted-foreground")}>{s.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="relative h-88 overflow-hidden rounded-[22px] bg-accent @3xl:h-104">
          <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.65, bounce: 0.12 }}>
            <LayoutGroup id={id}>
              <AnimatePresence initial={false}>
                <motion.div key={at} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }} className="absolute inset-0 grid place-items-center">
                  {steps[at]!.show}
                </motion.div>
              </AnimatePresence>
            </LayoutGroup>
          </MotionConfig>
        </div>
      </div>
    </section>
  );
}
