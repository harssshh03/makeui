"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { Btn, Face, Mark, Panel, PanelHead, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TimeOption {
  id: string;
  /** "Thursday 8 January". */
  day: string;
  /** "10:00 to 10:30". */
  time: string;
  /** Why this one, in a few words. */
  reason: string;
  /** Names of the people who cannot make it. */
  misses?: string[];
}

export interface SmartSchedulerProps {
  /** What it is for. */
  title: string;
  /** Everybody who should come. */
  people: string[];
  /** Best one first. Three are enough. */
  options: TimeOption[];
  /** Called with the id of the chosen time. */
  onPick: (id: string) => void;
  /** Called when none of them suits. */
  onMore?: () => void;
  className?: string;
}

/** Three times, each with its reason. Pick one and the others step aside. */
export function SmartScheduler({ title, people, options, onPick, onMore, className }: SmartSchedulerProps) {
  const spring = useSettle();
  const [picked, setPicked] = React.useState<string | null>(null);
  const chosen = options.find((o) => o.id === picked);
  return (
    <Panel data-slot="smart-scheduler" className={cn("max-w-sm p-2.5", className)}>
      <PanelHead className="px-2.5 pt-1.5 pb-2" title={title} note={chosen ? "Everybody has been told" : `${people.length} people, three good times`} />
      <ul className="m-0 flex list-none flex-col p-0">
        <AnimatePresence initial={false}>
          {options
            .filter((o) => !picked || o.id === picked)
            .map((o, i) => {
              const on = o.id === picked;
              const misses = o.misses ?? [];
              return (
                <motion.li key={o.id} layout="position" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                  <button
                    type="button"
                    disabled={on}
                    onClick={() => {
                      setPicked(o.id);
                      onPick(o.id);
                    }}
                    className={cn("mb-1.5 flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 px-3.5 py-3 text-left text-sm text-fg outline-none transition-colors duration-200 focus-visible:bg-brand/14 disabled:cursor-default", on ? "bg-brand/16" : i === 0 ? "bg-surface hover:bg-accent" : "bg-transparent hover:bg-surface")}
                  >
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block text-[13px] text-muted-foreground">{o.day}</span>
                      <span className="block text-base font-semibold tracking-[-0.01em] tabular-nums">{o.time}</span>
                      <span className="mt-0.5 block text-[13px] text-body">{o.reason}</span>
                    </span>
                    {on ? (
                      <Mark state="done" className="size-6" />
                    ) : (
                      <span role="img" aria-label={misses.length ? `${misses.join(", ")} cannot come` : "Everybody can come"} className="flex">
                        {people.map((p) => (
                          <Face key={p} name={p} className={cn("-ml-1.5 size-6.5 text-[10px] first:ml-0", misses.includes(p) && "opacity-25 grayscale")} />
                        ))}
                      </span>
                    )}
                  </button>
                </motion.li>
              );
            })}
        </AnimatePresence>
      </ul>
      <Btn tone="quiet" onClick={() => (picked ? setPicked(null) : onMore?.())} className="w-full">
        <Swap id={picked ? "undo" : "more"}>{picked ? "Take it back" : "None of these"}</Swap>
      </Btn>
    </Panel>
  );
}
