"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowDownIcon } from "@phosphor-icons/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FunnelChartProps {
  /** Steps in order, each with how many got there. */
  steps: { label: string; value: number }[];
  title: string;
  className?: string;
}

/** Between two steps it says how many went on, because that is the part you can change. */
export function FunnelChart({ steps, title, className }: FunnelChartProps) {
  const spring = useSettle();
  const [over, setOver] = React.useState<number | null>(null);
  const first = steps[0]?.value || 1;
  const worst = steps.reduce((low, s, i) => (i && s.value / (steps[i - 1]?.value || 1) < (steps[low]?.value ?? 0) / (steps[low - 1]?.value || 1) ? i : low), 1);
  return (
    <figure aria-label={title} data-slot="funnel-chart" onPointerLeave={() => setOver(null)} className={cn("m-0 flex w-full flex-col text-sm text-fg", className)}>
      {steps.map((step, i) => {
        const share = step.value / first;
        const before = steps[i - 1];
        const kept = before ? step.value / (before.value || 1) : 1;
        return (
          <div key={step.label} onPointerEnter={() => setOver(i)} className={cn("transition-opacity duration-150", over !== null && over !== i && "opacity-45")}>
            {before ? (
              <p className={cn("m-0 flex items-center gap-1.5 py-1.5 pl-1 text-xs", i === worst ? "font-medium text-destructive" : "text-muted-foreground")}>
                <ArrowDownIcon weight="bold" className="size-3" />
                {Math.round(kept * 100)}% went on, {(before.value - step.value).toLocaleString("en-US")} left
              </p>
            ) : null}
            <div className="flex items-center gap-4">
              <span className="h-9 flex-1">
                <motion.span
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.max(1.5, share * 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ ...spring, delay: i * 0.08 }}
                  className="block h-full rounded-r-[10px] rounded-l-[4px] bg-chart-1"
                  style={{ opacity: 1 - i * (0.6 / steps.length) }}
                />
              </span>
              <span className="w-28 text-left leading-tight">
                <span className="block font-semibold tabular-nums">{step.value.toLocaleString("en-US")}</span>
                <span className="block text-[13px] text-muted-foreground">{step.label}</span>
              </span>
            </div>
          </div>
        );
      })}
    </figure>
  );
}
