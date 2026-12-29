"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Slider } from "@/components/ui/slider";
import { Panel, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PricedModel {
  id: string;
  name: string;
  /** Dollars for a million tokens sent. */
  input: number;
  /** Dollars for a million tokens written. */
  output: number;
}

export interface LlmCostCalculatorProps {
  /** Put your own prices in. They change often. */
  models: PricedModel[];
  /** Answers a day at the start. */
  answers?: number;
  /** Words sent with each question at the start. */
  wordsIn?: number;
  /** Words written back at the start. */
  wordsOut?: number;
  className?: string;
}

const money = (n: number) => (n < 10 ? `$${n.toFixed(2)}` : `$${Math.round(n).toLocaleString("en-US")}`);
/* The sliders run on doublings, so both ten and a hundred thousand are easy to reach. */
const steps = (from: number, to: number) => {
  const list: number[] = [];
  for (let size = from; size <= to; size *= 10) for (const m of [1, 2, 5]) if (size * m <= to) list.push(size * m);
  return list;
};
const nearest = (list: number[], v: number) => list.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(list[best]! - v) ? i : best), 0);
const DAY = steps(10, 100000);
const WORDS = steps(10, 50000);

/** Set how busy it will be. The bills sort themselves, cheapest on top. */
export function LlmCostCalculator({ models, answers = 1000, wordsIn = 1000, wordsOut = 200, className }: LlmCostCalculatorProps) {
  const spring = useSettle();
  const [a, setA] = React.useState(nearest(DAY, answers));
  const [i, setI] = React.useState(nearest(WORDS, wordsIn));
  const [o, setO] = React.useState(nearest(WORDS, wordsOut));
  // A token is about three quarters of a word.
  const bill = (m: PricedModel) => (DAY[a]! * 30 * ((WORDS[i]! / 0.75) * m.input + (WORDS[o]! / 0.75) * m.output)) / 1e6;
  const sorted = [...models].sort((x, y) => bill(x) - bill(y));
  const max = Math.max(...models.map(bill), 0.01);
  const words = (list: number[]) => (v: number) => (list[v] ?? 0).toLocaleString("en-US");
  return (
    <Panel data-slot="llm-cost-calculator" className={className}>
      <Slider label="Answers a day" value={a} min={0} max={DAY.length - 1} onValueChange={setA} formatValue={words(DAY)} />
      <div className="grid gap-x-6 sm:grid-cols-2">
        <Slider label="Words in" value={i} min={0} max={WORDS.length - 1} onValueChange={setI} formatValue={words(WORDS)} />
        <Slider label="Words out" value={o} min={0} max={WORDS.length - 1} onValueChange={setO} formatValue={words(WORDS)} />
      </div>
      <ul aria-label="Cost each month" className="m-0 mt-4 flex list-none flex-col gap-1.5 p-0">
        {sorted.map((m, n) => (
          <motion.li key={m.id} layout="position" transition={spring} className="relative isolate flex h-12 items-center justify-between overflow-hidden rounded-2xl bg-surface px-4">
            <motion.span aria-hidden="true" initial={false} animate={{ width: `${(bill(m) / max) * 100}%` }} transition={spring} className={cn("absolute inset-y-0 left-0 -z-10 transition-colors", n ? "bg-line-strong" : "bg-brand/28")} />
            <span className="font-medium">{m.name}</span>
            <span className="tabular-nums">
              <b className="font-semibold">{money(bill(m))}</b> <span className="text-[13px] text-body">a month</span>
            </span>
          </motion.li>
        ))}
      </ul>
    </Panel>
  );
}
