"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Sparkline } from "@/components/ui/sparkline";
import { Btn, Face, Fold, Mark, Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface HealthAccount {
  id: string;
  name: string;
  /** What they pay, ready to show: "$420 a month". */
  worth: string;
  /** Health from 0 to 100, oldest first. The last one is today. */
  history: number[];
  /** Why it moves, the strongest reason first. */
  why: string[];
  /** The one thing to do. Leave it out when all is well. */
  todo?: string;
}

export interface AccountHealthProps {
  /** Any order. The one that slipped the most comes first. */
  accounts: HealthAccount[];
  /** Called when the one thing is done. */
  onAct?: (id: string) => void;
  className?: string;
}

const slip = (a: HealthAccount) => (a.history.at(-1) ?? 0) - (a.history[0] ?? 0);

/** Sorted by who is slipping, not by who is lowest. Open one for the reasons and the one thing to do. */
export function AccountHealth({ accounts, onAct, className }: AccountHealthProps) {
  const spring = useSettle();
  const sorted = [...accounts].sort((a, b) => slip(a) - slip(b));
  const [open, setOpen] = React.useState<string | null>(sorted[0]?.id ?? null);
  const [done, setDone] = React.useState<string[]>([]);
  const list = [...sorted.filter((a) => !done.includes(a.id)), ...sorted.filter((a) => done.includes(a.id))];
  const drifting = list.filter((a) => a.todo && !done.includes(a.id)).length;
  return (
    <Panel data-slot="account-health" className={cn("p-2.5", className)}>
      <PanelHead className="px-2.5 pt-1.5 pb-1" title={drifting ? `${drifting} are drifting away` : "Everybody is fine"} note="Last eight weeks" />
      <ul className="m-0 list-none p-0">
        {list.map((a) => {
          const on = open === a.id;
          const over = done.includes(a.id);
          return (
            <motion.li key={a.id} layout="position" transition={spring} className={cn("rounded-2xl transition-colors", on && "bg-surface")}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : a.id)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-2.5 py-2.5 text-left text-sm text-fg outline-none transition-colors hover:bg-surface focus-visible:bg-brand/12"
              >
                {over ? <Mark state="done" className="mx-2 size-5" /> : <Face name={a.name} className="size-9" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{over ? "Taken care of" : on ? a.worth : a.why[0]}</span>
                </span>
                <Sparkline values={a.history} label={`${a.name}, health`} trend />
                <span className="w-7 text-right font-medium tabular-nums">{a.history.at(-1)}</span>
              </button>
              <Fold open={on} className="px-3 pt-0.5 pb-3 pl-14.5">
                <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[13px] text-body">
                  {a.why.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
                {a.todo && !over ? (
                  <Btn
                    tone="solid"
                    className="mt-3"
                    onClick={() => {
                      setDone([...done, a.id]);
                      setOpen(null);
                      onAct?.(a.id);
                    }}
                  >
                    {a.todo}
                  </Btn>
                ) : null}
              </Fold>
            </motion.li>
          );
        })}
      </ul>
    </Panel>
  );
}
