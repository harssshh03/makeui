"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Face, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export interface TestimonialsProps {
  title: string;
  quotes: Testimonial[];
  className?: string;
}

/** One voice at a time, big enough to read. Press a face to hear from them. */
export function Testimonials({ title, quotes, className }: TestimonialsProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const spring = useSettle();
  const [on, setOn] = React.useState(0);
  const now = quotes[on] ?? quotes[0]!;
  return (
    <section data-slot="testimonials" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <h2 className="m-0 text-sm font-normal text-muted-foreground">{title}</h2>
      <div className="mt-6 grid items-start [&>*]:col-start-1 [&>*]:row-start-1">
        {/* Every quote is there, unseen, so the tallest one decides the height and nothing jumps. */}
        {quotes.map((q) => (
          <p key={q.name} aria-hidden="true" className="invisible m-0 max-w-[30ch] text-[clamp(1.5rem,4.6cqw,2.5rem)] leading-[1.18] font-medium tracking-[-0.035em]">
            “{q.quote}”
          </p>
        ))}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.blockquote
            key={now.name}
            id={`${id}-quote`}
            aria-live="polite"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(5px)", transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
            className="m-0 max-w-[30ch] text-[clamp(1.5rem,4.6cqw,2.5rem)] leading-[1.18] font-medium tracking-[-0.035em] text-balance"
          >
            “{now.quote}”
          </motion.blockquote>
        </AnimatePresence>
      </div>
      <div role="radiogroup" aria-label="Who is talking" className="mt-9 flex flex-wrap gap-1.5">
        {quotes.map((q, i) => (
          <button
            key={q.name}
            type="button"
            role="radio"
            aria-checked={on === i}
            aria-controls={`${id}-quote`}
            aria-label={`${q.name}, ${q.role}`}
            tabIndex={on === i ? 0 : -1}
            onClick={() => setOn(i)}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
              if (!by) return;
              const to = (i + by + quotes.length) % quotes.length;
              setOn(to);
              (e.currentTarget.parentElement?.children[to] as HTMLElement | undefined)?.focus();
            }}
            className="relative isolate flex h-13 cursor-pointer items-center rounded-full border-0 bg-transparent p-1.5 text-left text-fg outline-none focus-visible:bg-brand/12"
          >
            {on === i ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-full bg-accent" /> : null}
            <Face name={q.name} className={cn("size-10 text-sm transition-opacity", on !== i && "opacity-60 hover:opacity-100")} />
            <motion.span initial={false} animate={{ width: on === i ? "auto" : 0, opacity: on === i ? 1 : 0 }} transition={spring} className="overflow-hidden whitespace-nowrap">
              <span className="block pr-4 pl-3 text-sm leading-tight">
                <b className="block font-medium">{q.name}</b>
                <span className="text-[13px] text-muted-foreground">{q.role}</span>
              </span>
            </motion.span>
          </button>
        ))}
      </div>
    </section>
  );
}
