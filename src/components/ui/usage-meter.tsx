"use client";

import { motion } from "motion/react";
import { WarningIcon } from "@phosphor-icons/react";

import { Btn, Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface UsageMeterProps {
  plan: string;
  /** Such as “Starts again on 1 October”. */
  resets: string;
  /** How much of the month is behind you, 0 to 1. Draws the guess where you will end up. */
  passed: number;
  limits: { name: string; used: number; of: number; unit?: string; /** Does not start again, such as storage. */ stays?: boolean }[];
  onUpgrade?: () => void;
  className?: string;
}

/** What is used in solid, where this pace ends in pale. You see trouble a week before it comes. */
export function UsageMeter({ plan, resets, passed, limits, onUpgrade, className }: UsageMeterProps) {
  const spring = useSettle();
  const say = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  return (
    <Panel data-slot="usage-meter" className={cn("max-w-sm", className)}>
      <PanelHead title={plan} note={resets}>
        {onUpgrade ? <Btn onClick={onUpgrade}>Get more</Btn> : null}
      </PanelHead>
      <ul className="m-0 mt-5 flex list-none flex-col gap-5 p-0">
        {limits.map((l) => {
          const share = l.used / l.of;
          const guess = l.stays ? share : share / Math.max(0.05, passed);
          const tight = share >= 1 || guess > 1;
          return (
            <li key={l.name}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{l.name}</span>
                <span className="text-[13px] text-muted-foreground tabular-nums">
                  <span className="text-fg">{say(l.used)}</span> of {say(l.of)}
                  {l.unit ? ` ${l.unit}` : ""}
                </span>
              </div>
              <div role="meter" aria-label={l.name} aria-valuemin={0} aria-valuemax={l.of} aria-valuenow={l.used} className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-accent">
                <motion.span initial={false} animate={{ width: `${Math.min(1, guess) * 100}%` }} transition={spring} className={cn("absolute inset-y-0 left-0 rounded-full transition-colors duration-300", tight ? "bg-chart-2/28" : "bg-brand/22")} />
                <motion.span initial={false} animate={{ width: `${Math.min(1, share) * 100}%` }} transition={spring} className={cn("absolute inset-y-0 left-0 rounded-full transition-colors duration-300", tight ? "bg-chart-2" : "bg-brand")} />
              </div>
              <p className="mt-1.5 mb-0 flex items-center gap-1 text-[13px] text-muted-foreground">
                {tight ? <WarningIcon weight="fill" aria-hidden="true" className="size-3.5 text-chart-2" /> : null}
                {share >= 1 ? "All used up" : l.stays ? `${say(l.of - l.used)} ${l.unit ?? ""} free` : tight ? "At this pace it will not last the month" : `About ${say(Math.round(l.used / passed))} by the end`}
              </p>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
