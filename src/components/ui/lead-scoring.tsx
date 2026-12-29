"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Slider } from "@/components/ui/slider";
import { hue } from "@/components/ui/chart-kit";
import { Face, Panel, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Lead {
  id: string;
  name: string;
  /** Who they are, in a few words. */
  note: string;
  /** How well they do on each factor, 0 to 1, by factor id. */
  facts: Record<string, number>;
}

export interface LeadScoringProps {
  /** Up to three things that can matter. */
  factors: { id: string; label: string }[];
  leads: Lead[];
  /** How much each factor matters, 0 to 10, by factor id. */
  weights: Record<string, number>;
  /** Called while a slider moves. */
  onWeightsChange: (weights: Record<string, number>) => void;
  className?: string;
}

/** The bar of each lead is made of its reasons, so you see why it stands where it stands. */
export function LeadScoring({ factors, leads, weights, onWeightsChange, className }: LeadScoringProps) {
  const spring = useSettle();
  const total = factors.reduce((sum, f) => sum + (weights[f.id] ?? 0), 0) || 1;
  const part = (l: Lead, id: string) => ((l.facts[id] ?? 0) * (weights[id] ?? 0) * 100) / total;
  const score = (l: Lead) => factors.reduce((sum, f) => sum + part(l, f.id), 0);
  const sorted = [...leads].sort((a, b) => score(b) - score(a));
  return (
    <Panel data-slot="lead-scoring" className={className}>
      <div className="grid gap-x-5 sm:grid-cols-3">
        {factors.map((f, i) => (
          <div key={f.id} style={{ "--brand": hue(i) } as React.CSSProperties}>
            <Slider label={f.label} value={weights[f.id] ?? 0} min={0} max={10} onValueChange={(v) => onWeightsChange({ ...weights, [f.id]: v })} />
          </div>
        ))}
      </div>
      <ol className="m-0 mt-3 list-none p-0">
        {sorted.map((l, n) => (
          <motion.li key={l.id} layout="position" transition={spring} className="flex h-15 items-center gap-3">
            <Face name={l.name} className="size-9" />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="truncate">
                  <span className="font-medium">{l.name}</span> <span className="text-[13px] text-muted-foreground">{l.note}</span>
                </span>
                <span className={cn("font-medium tabular-nums", n > 0 && "text-body")}>{Math.round(score(l))}</span>
              </span>
              <span aria-hidden="true" className="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full bg-accent">
                {factors.map((f, i) => (
                  <motion.span key={f.id} initial={false} animate={{ width: `${part(l, f.id)}%` }} transition={spring} style={{ background: hue(i) }} className="block h-full" />
                ))}
              </span>
            </span>
          </motion.li>
        ))}
      </ol>
    </Panel>
  );
}
