"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { Line, tint } from "@/components/ui/code-kit";
import { Btn, Choice, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CodeDemoProps {
  title: string;
  text: string;
  /** Each tab has a file and what it makes. */
  tabs: { name: string; code: string; result: React.ReactNode }[];
  className?: string;
}

/** The code on the left is what runs on the right. Change the tab and both change together. */
export function CodeDemo({ title, text, tabs, className }: CodeDemoProps) {
  const { copied, copy } = useCopy();
  const reduced = useReducedMotion();
  const [on, setOn] = React.useState(tabs[0]?.name ?? "");
  const tab = tabs.find((t) => t.name === on) ?? tabs[0]!;
  const rows = Math.max(...tabs.map((t) => t.code.split("\n").length));
  return (
    <section data-slot="code-demo" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <header className="flex flex-wrap items-end justify-between gap-6 px-5 pt-7 pb-8 @3xl:px-7 @3xl:pt-10">
        <div>
          <h2 className="m-0 max-w-[16ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
          <p className="mt-4 mb-0 max-w-md text-base leading-relaxed text-body">{text}</p>
        </div>
        <Choice label="Example" value={on} onValueChange={setOn} options={tabs.map((t) => ({ value: t.name, label: t.name }))} />
      </header>
      <div className="grid gap-3 @xl:grid-cols-[1.5fr_1fr]">
        <div className="relative min-w-0 rounded-[22px] bg-accent p-5 pb-14">
          <Btn size="icon" tone="quiet" aria-label={copied ? "Copied" : "Copy code"} onClick={() => copy(tab.code)} className="absolute right-3 bottom-3">
            <Swap id={copied ? "yes" : "no"}>{copied ? <CheckIcon weight="bold" className="size-4 text-success" /> : <CopyIcon className="size-4" />}</Swap>
          </Btn>
          <pre className="m-0 overflow-x-auto bg-transparent p-0 font-mono text-[13px] leading-6 [scrollbar-width:none]" style={{ minHeight: rows * 24 }}>
            <motion.code key={tab.name} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="block">
              {tint(tab.code).map((bits, i) => (
                <span key={i} className="block min-h-6">
                  <Line bits={bits} />
                </span>
              ))}
            </motion.code>
          </pre>
        </div>
        <div className="grid min-h-52 place-items-center overflow-hidden rounded-[22px] bg-brand/10 p-5">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={tab.name} initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ type: "spring", duration: 0.4, bounce: 0.2 }} className="grid w-full place-items-center">
              {tab.result}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
