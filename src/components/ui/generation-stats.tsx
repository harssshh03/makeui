"use client";

import * as React from "react";
import { motion } from "motion/react";

import { hue, Legend } from "@/components/ui/chart-kit";
import { Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface GenerationStatsProps {
  /** Which model wrote it. */
  model: string;
  /** Where the time went, in order. */
  phases: { label: string; ms: number }[];
  /** Tokens sent. */
  tokensIn: number;
  /** How many of those came from the cache. */
  cached?: number;
  /** Tokens written. */
  tokensOut: number;
  /** What it cost, in dollars. */
  cost: number;
  className?: string;
}

const time = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);

/** One answer taken apart. The long bar is the thing to fix. */
export function GenerationStats({ model, phases, tokensIn, cached = 0, tokensOut, cost, className }: GenerationStatsProps) {
  const spring = useSettle();
  const [on, setOn] = React.useState<number | null>(null);
  const total = phases.reduce((sum, p) => sum + p.ms, 0);
  const last = phases.at(-1);
  const slowest = phases.reduce((best, p, i) => (p.ms > phases[best]!.ms ? i : best), 0);
  const shown = phases[on ?? slowest];
  const facts = [
    { label: "words a second", value: String(Math.round((tokensOut * 0.75) / Math.max(0.001, (last?.ms ?? 1) / 1000))) },
    { label: `read, ${tokensIn ? Math.round((cached / tokensIn) * 100) : 0}% from cache`, value: tokensIn.toLocaleString("en-US") },
    { label: "written", value: tokensOut.toLocaleString("en-US") },
  ];
  return (
    <Panel data-slot="generation-stats" className={className}>
      <div className="flex items-start justify-between gap-3">
        <span>
          <span className="block text-[13px] text-muted-foreground">{model}</span>
          <b className="text-3xl leading-tight font-semibold tracking-[-0.04em] tabular-nums">{time(total)}</b>
        </span>
        <span className="text-right">
          <span className="block text-[13px] text-muted-foreground">It cost</span>
          <b className="text-3xl leading-tight font-semibold tracking-[-0.04em] tabular-nums">{cost < 0.1 ? `${(cost * 100).toFixed(2)}¢` : `$${cost.toFixed(2)}`}</b>
        </span>
      </div>
      <div role="img" aria-label={phases.map((p) => `${p.label}, ${time(p.ms)}`).join(". ")} onPointerLeave={() => setOn(null)} className="mt-5 flex h-9 gap-1">
        {phases.map((p, i) => (
          <motion.span
            key={p.label}
            initial={{ flexGrow: 0 }}
            whileInView={{ flexGrow: p.ms / total }}
            viewport={{ once: true }}
            transition={{ ...spring, delay: spring.duration ? i * 0.12 : 0 }}
            onPointerEnter={() => setOn(i)}
            style={{ background: hue(i), flexBasis: 0 }}
            className={cn("min-w-1.5 rounded-lg transition-opacity duration-150", on !== null && on !== i && "opacity-35")}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Legend items={phases.map((p, i) => ({ label: p.label, color: hue(i) }))} />
        <span className="text-[13px] font-medium tabular-nums">
          <Swap id={shown?.label ?? ""}>{shown ? `${shown.label} ${time(shown.ms)}` : ""}</Swap>
        </span>
      </div>
      <dl className="m-0 mt-5 grid grid-cols-3 gap-2">
        {facts.map((f) => (
          <div key={f.label} className="flex flex-col-reverse justify-end rounded-2xl bg-surface px-3.5 py-3">
            <dt className="text-xs leading-snug text-muted-foreground">{f.label}</dt>
            <dd className="m-0 text-lg font-semibold tracking-[-0.02em] tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
