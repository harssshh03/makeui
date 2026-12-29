"use client";

import * as React from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";

import { cn } from "@/lib/utils";

export interface HowItWorksProps {
  title: string;
  steps: { title: string; text: string; icon: React.ReactNode }[];
  className?: string;
}

/** The line follows your reading, and a step lights up when the line gets there. */
export function HowItWorks({ title, steps, className }: HowItWorksProps) {
  const reduced = useReducedMotion();
  const list = React.useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.85", "end 0.7"] });
  const [at, setAt] = React.useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setAt(v));
  const far = reduced ? 1 : at;
  return (
    <section data-slot="how-it-works" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <h2 className="m-0 max-w-[18ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
      <ol ref={list} className="m-0 mt-10 grid list-none gap-x-6 p-0 @xl:grid-cols-3">
        {steps.map((s, i) => {
          const share = Math.min(1, Math.max(0, far * steps.length - i));
          const lit = share > 0.08;
          return (
            <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-x-4 @xl:block">
              <div className="flex flex-col items-center @xl:flex-row">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl transition-colors duration-300 [&>svg]:size-5", lit ? "bg-brand/14 text-brand-text" : "bg-accent text-muted-foreground")}>{s.icon}</span>
                <span className="relative my-2 h-auto w-0.5 flex-1 overflow-hidden rounded-full bg-accent @xl:my-0 @xl:ml-4 @xl:h-0.5 @xl:w-auto">
                  <span className="absolute inset-0 origin-top rounded-full bg-brand @xl:hidden" style={{ transform: `scaleY(${share})` }} />
                  <span className="absolute inset-0 hidden origin-left rounded-full bg-brand @xl:block" style={{ transform: `scaleX(${share})` }} />
                </span>
              </div>
              <div className="pb-8 @xl:pt-5 @xl:pb-0">
                <h3 className="m-0 text-base font-semibold tracking-[-0.01em]">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-1.5 mb-0 text-sm leading-relaxed text-body">{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
