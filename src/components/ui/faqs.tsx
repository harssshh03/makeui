"use client";

import * as React from "react";

import { Fold } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FaqsProps {
  title: string;
  /** Under the title: where to go when the answer is not here. */
  note?: React.ReactNode;
  faqs: { question: string; answer: React.ReactNode }[];
  className?: string;
}

/** One answer open at a time. Arrow keys walk through the questions. */
export function Faqs({ title, note, faqs, className }: FaqsProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState(0);
  return (
    <section data-slot="faqs" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <div className="grid gap-8 @xl:grid-cols-[1fr_1.6fr] @xl:gap-10">
        <div>
          <h2 className="m-0 max-w-[12ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
          {note ? <p className="mt-4 mb-0 max-w-64 text-sm leading-relaxed text-muted-foreground">{note}</p> : null}
        </div>
        <div className="-mx-4 flex flex-col gap-1">
          {faqs.map((f, i) => {
            const on = open === i;
            return (
              <div key={f.question} className={cn("rounded-2xl transition-colors duration-250", on && "bg-accent")}>
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`${id}-${i}`}
                    onClick={() => setOpen(on ? -1 : i)}
                    onKeyDown={(e) => {
                      const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                      if (!by) return;
                      e.preventDefault();
                      const all = e.currentTarget.closest("section")?.querySelectorAll<HTMLElement>("h3 > button");
                      all?.[(i + by + faqs.length) % faqs.length]?.focus();
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-0 bg-transparent px-4 py-3.5 text-left text-[15px] font-medium text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12 aria-expanded:hover:bg-transparent"
                  >
                    {f.question}
                    <span aria-hidden="true" className="relative size-3 shrink-0 text-muted-foreground">
                      <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rounded-full bg-current" />
                      <span className={cn("absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rounded-full bg-current transition-[rotate] duration-250 ease-[cubic-bezier(.2,0,0,1)]", !on && "rotate-90")} />
                    </span>
                  </button>
                </h3>
                <Fold open={on} id={`${id}-${i}`}>
                  <div className="px-4 pb-4 text-sm leading-relaxed text-pretty text-body">{f.answer}</div>
                </Fold>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
