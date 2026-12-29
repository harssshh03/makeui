"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Mark, Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface StatusProvider {
  id: string;
  name: string;
  up: boolean;
  /** How fast it answers now, in milliseconds. */
  ms: number;
  /** The part of each day it worked, 0 to 1, oldest first. */
  days: number[];
}

export interface ProviderStatusProps {
  /** In the order they take over from each other. */
  providers: StatusProvider[];
  className?: string;
}

/** The first one that works does the work. When it fails, the next in line takes over. */
export function ProviderStatus({ providers, className }: ProviderStatusProps) {
  const id = React.useId();
  const spring = useSettle();
  const [on, setOn] = React.useState<{ id: string; day: number } | null>(null);
  const now = providers.find((p) => p.up);
  const down = providers.filter((p) => !p.up);
  return (
    <Panel data-slot="provider-status" className={cn("p-2.5", className)} onPointerLeave={() => setOn(null)}>
      <div role="status" className="px-2.5 pt-1.5 pb-2">
        <h3 className="m-0 text-lg leading-snug font-semibold tracking-[-0.02em]">
          <Swap id={now?.id ?? "none"}>{now ? `${now.name} answers` : "Nobody answers"}</Swap>
        </h3>
        <p className="m-0 text-[13px] text-muted-foreground">{down.length ? `${down.map((p) => p.name).join(" and ")} ${down.length > 1 ? "are" : "is"} down` : "Everything works"}</p>
      </div>
      <ol className="m-0 list-none p-0">
        {providers.map((p) => {
          const all = (p.days.reduce((a, b) => a + b, 0) / Math.max(1, p.days.length)) * 100;
          const day = on?.id === p.id ? p.days[on.day] : undefined;
          return (
            <li key={p.id} className="relative isolate rounded-2xl px-2.5 py-3">
              {p === now ? <motion.span layoutId={`${id}-now`} transition={spring} className="absolute inset-0 -z-10 rounded-2xl bg-surface" /> : null}
              <span className="flex items-center gap-2.5">
                <Mark state={p.up ? "done" : "failed"} className="size-4.5" />
                <span className="font-medium">{p.name}</span>
                <span className={cn("flex-1 text-[13px]", p.up ? "text-muted-foreground" : "text-destructive")}>{p.up ? `${p.ms} ms` : "down"}</span>
                <span className="text-[13px] text-body tabular-nums">{day === undefined ? `${all.toFixed(1)}%` : `${(p.days.length - 1 - on!.day) || "to"}${p.days.length - 1 - on!.day ? " days ago" : "day"}, ${(day * 100).toFixed(0)}%`}</span>
              </span>
              <span role="img" aria-label={`${p.name} worked ${all.toFixed(1)}% of the last ${p.days.length} days`} onPointerLeave={() => setOn(null)} className="mt-2.5 flex h-7 items-end">
                {p.days.map((d, i) => (
                  <span key={i} onPointerEnter={() => setOn({ id: p.id, day: i })} className="flex h-full flex-1 items-end px-px">
                    {/* Bad days are short and coloured. Good days are full and quiet. */}
                    <span style={{ height: `${Math.max(18, d * 100)}%` }} className={cn("block w-full rounded-[3px] transition-opacity duration-100", d > 0.98 ? "bg-line-strong" : d > 0.8 ? "bg-chart-2" : "bg-destructive", on?.id === p.id && on.day !== i && "opacity-45")} />
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
