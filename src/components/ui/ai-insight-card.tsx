"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Tip, Numbers } from "@/components/ui/chart-kit";
import { Btn, Fold, Panel, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AiInsightCardProps {
  /** The finding in one sentence. */
  title: string;
  /** Why it is so, in one or two more. */
  text: string;
  /** One bar each. */
  values: number[];
  /** Under the bars, same order as the values. */
  labels: string[];
  /** Index of the bar where things changed. Everything from there on is coloured. */
  turn: number;
  /** How a value reads in the little box. */
  format?: (value: number) => string;
  /** The next step, on the button. */
  action: string;
  /** Called by the button. */
  onAction?: () => void;
  /** Called when it is put away. */
  onDismiss?: () => void;
  className?: string;
}

/** One finding. The bars before the change are grey, so the eye lands where it happened. */
export function AiInsightCard({ title, text, values, labels, turn, format = String, action, onAction, onDismiss, className }: AiInsightCardProps) {
  const spring = useSettle();
  const [at, setAt] = React.useState<number | null>(null);
  const [away, setAway] = React.useState(false);
  const max = Math.max(...values, 1);
  const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
  const before = mean(values.slice(0, turn));
  return (
    <Panel data-slot="ai-insight-card" className={className}>
      <Fold open={away} className="flex items-center gap-3">
        <span className="min-w-0 flex-1 truncate text-body">You will not see this one again</span>
        <Btn size="sm" onClick={() => setAway(false)}>
          Bring it back
        </Btn>
      </Fold>
      <Fold open={!away}>
        <h3 className="m-0 text-xl leading-tight font-semibold tracking-[-0.025em] text-balance">{title}</h3>
        <p className="m-0 mt-2 leading-relaxed text-body">{text}</p>
        <div className="relative mt-6" onPointerLeave={() => setAt(null)}>
          <div aria-hidden="true" className="flex h-28 items-end gap-1.5">
            {values.map((v, i) => (
              <span key={i} onPointerEnter={() => setAt(i)} className="flex h-full flex-1 items-end">
                <motion.span
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.max(3, (v / max) * 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ ...spring, delay: spring.duration ? i * 0.025 : 0 }}
                  className={cn("block w-full rounded-md transition-[background-color,opacity] duration-150", i >= turn ? "bg-brand" : "bg-line-strong", at !== null && at !== i && "opacity-50")}
                />
              </span>
            ))}
          </div>
          {/* The usual level, only where it is broken. */}
          <span aria-hidden="true" style={{ bottom: `${(before / max) * 100}%`, left: `${(turn / values.length) * 100}%` }} className="absolute right-0 h-0.5 rounded-full bg-fg/60" />
          <Tip open={at !== null} x={((at ?? 0) + 0.5) / values.length} y={(1 - (values[at ?? 0] ?? 0) / max) * 112}>
            <b className="block text-fg">{format(values[at ?? 0] ?? 0)}</b>
            {labels[at ?? 0]}
          </Tip>
        </div>
        <div aria-hidden="true" className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{labels[0]}</span>
          <span>{labels.at(-1)}</span>
        </div>
        <Numbers caption={title} head={["When", "Value"]} rows={values.map((v, i) => [labels[i] ?? "", format(v)])} />
        <div className="mt-5 flex gap-2">
          <Btn tone="solid" onClick={onAction}>
            {action}
          </Btn>
          <Btn
            tone="quiet"
            onClick={() => {
              setAway(true);
              onDismiss?.();
            }}
          >
            I know already
          </Btn>
        </div>
      </Fold>
    </Panel>
  );
}
