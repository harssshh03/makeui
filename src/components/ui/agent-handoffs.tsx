"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, PaperclipIcon } from "@phosphor-icons/react";

import { Face, Fold, Glow, Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Handoff {
  id: string;
  /** Who had the task. */
  name: string;
  role: string;
  /** What they did with it. */
  did: string;
  /** What they passed on to the next one. */
  passed?: string[];
  took?: string;
}

export interface AgentHandoffsProps {
  task: string;
  /** In the order they had it. The last one has it now. */
  steps: Handoff[];
  /** The task is finished. */
  done?: boolean;
  className?: string;
}

/** The task moves down the line. Open a step to see what was passed along with it. */
export function AgentHandoffs({ task, steps, done = false, className }: AgentHandoffsProps) {
  const id = React.useId();
  const spring = useSettle();
  const [open, setOpen] = React.useState<string | null>(null);
  return (
    <Panel data-slot="agent-handoffs" className={cn("max-w-sm", className)}>
      <PanelHead title={task} note={done ? "Finished" : `${steps.at(-1)?.name ?? "Nobody"} has it now`} />
      <ol className="m-0 mt-4 list-none p-0">
        <AnimatePresence initial={false}>
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            const has = Boolean(s.passed?.length);
            return (
              <motion.li key={s.id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="relative pl-12">
                {last ? null : <span aria-hidden="true" className="absolute top-10 bottom-1 left-[15px] w-0.5 rounded-full bg-accent" />}
                <span className="absolute top-1 left-0">
                  <Face name={s.name} className={cn("transition-opacity duration-300", !last && "opacity-60")} />
                  {last && !done ? <motion.span layoutId={`${id}-task`} transition={spring} aria-hidden="true" className="absolute -right-1 -bottom-1 size-3.5 rounded-full bg-brand shadow-[0_0_0_2px_var(--bg)]" /> : null}
                </span>
                <button
                  type="button"
                  disabled={!has}
                  aria-expanded={has ? open === s.id : undefined}
                  onClick={() => setOpen(open === s.id ? null : s.id)}
                  className="-ml-2 flex w-[calc(100%+0.5rem)] cursor-pointer items-start gap-3 rounded-xl border-0 bg-transparent px-2 py-1 text-left text-fg outline-none transition-colors enabled:hover:bg-accent focus-visible:bg-brand/12 disabled:cursor-default"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block">
                      <b className="font-semibold">{s.name}</b> <span className="text-[13px] text-muted-foreground">{s.role}</span>
                    </span>
                    <span className="block leading-snug text-body">{last && !done ? <Glow>{s.did}</Glow> : s.did}</span>
                  </span>
                  <span className="flex items-center gap-1 pt-0.5 text-[13px] text-muted-foreground tabular-nums">
                    {s.took}
                    {has ? <CaretDownIcon weight="bold" aria-hidden="true" className={cn("size-3 transition-transform duration-200", open === s.id && "rotate-180")} /> : null}
                  </span>
                </button>
                <Fold open={open === s.id}>
                  <ul className="m-0 mt-1 mb-1 flex list-none flex-col gap-1 rounded-2xl bg-accent px-3.5 py-2.5">
                    {s.passed?.map((p) => (
                      <li key={p} className="flex gap-2 text-[13px] text-body">
                        <PaperclipIcon weight="bold" aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </Fold>
                <span className="block h-3" />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </Panel>
  );
}
