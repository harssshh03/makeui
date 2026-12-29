"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PlanMatrixProps {
  plans: { id: string; name: string; price: string }[];
  /** One value per plan. True and false become marks. */
  rows: { name: string; values: (string | boolean)[] }[];
  /** The plan somebody has now. */
  current?: string;
  onPick?: (id: string) => void;
  className?: string;
}

const FIRST = 34;

/** A light follows the column you point at, so your eye never slips into the next plan. */
export function PlanMatrix({ plans, rows, current, onPick, className }: PlanMatrixProps) {
  const spring = useSettle();
  const home = Math.max(0, plans.findIndex((p) => p.id === current));
  const [on, setOn] = React.useState(home);
  const wide = (100 - FIRST) / plans.length;
  return (
    <div data-slot="plan-matrix" onPointerLeave={() => setOn(home)} className={cn("w-full max-w-lg overflow-x-auto rounded-3xl bg-bg p-3 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <div className="relative isolate min-w-88">
        <motion.span aria-hidden="true" initial={false} animate={{ left: `${FIRST + on * wide}%` }} transition={spring} style={{ width: `${wide}%` }} className="absolute inset-y-0 -z-10 rounded-[18px] bg-accent" />
        <table className="w-full table-fixed border-collapse text-center">
          <colgroup>
            <col style={{ width: `${FIRST}%` }} />
          </colgroup>
          <thead>
            <tr>
              <td />
              {plans.map((p, i) => (
                <th key={p.id} scope="col" onPointerEnter={() => setOn(i)} className="px-1 pt-4 pb-3 font-normal">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="block text-[13px] text-muted-foreground tabular-nums">{p.price}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row" className="h-10 truncate pr-2 pl-3 text-left text-[13px] font-normal text-body">
                  {r.name}
                </th>
                {plans.map((p, i) => {
                  const v = r.values[i];
                  return (
                    <td key={p.id} onPointerEnter={() => setOn(i)} className={cn("h-10 tabular-nums transition-colors duration-150", i === on ? "text-fg" : "text-muted-foreground")}>
                      {v === true ? (
                        <>
                          <CheckIcon weight="bold" aria-hidden="true" className={cn("mx-auto size-4 transition-colors", i === on && "text-brand")} />
                          <span className="sr-only">Yes</span>
                        </>
                      ) : v === false || v === undefined ? (
                        <>
                          <span aria-hidden="true" className="mx-auto block h-0.5 w-2.5 rounded-full bg-line-strong" />
                          <span className="sr-only">No</span>
                        </>
                      ) : (
                        v
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td />
              {plans.map((p, i) => (
                <td key={p.id} onPointerEnter={() => setOn(i)} className="px-2 pt-2 pb-3">
                  <Btn tone={i === on && p.id !== current ? "solid" : "quiet"} disabled={p.id === current} onFocus={() => setOn(i)} onClick={() => onPick?.(p.id)} aria-label={p.id === current ? `${p.name}, your plan` : `Choose ${p.name}`} className="w-full px-0">
                    {p.id === current ? "Yours" : "Choose"}
                  </Btn>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
