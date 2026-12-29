"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { hue, useWidth, curve, ticks, Tip, Legend, Numbers } from "@/components/ui/chart-kit";
import { Choice, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DashboardMetric {
  name: string;
  /** One number per day, the newest last. */
  now: number[];
  before: number[];
  format: (value: number) => string;
  /** Whether more is better. */
  good: "up" | "down";
  /** Why it moved, in plain words. */
  why: string;
  /** What it is made of. */
  parts: { label: string; value: number; change: number }[];
}

export interface MetricsDashboardProps {
  title: string;
  metrics: DashboardMetric[];
  days: string[];
  /** Adds the days up, or takes the middle of them. */
  className?: string;
}

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / (v.length || 1);

/** Four numbers on top. The one you pick is explained underneath: when, why and by whom. */
export function MetricsDashboard({ title, metrics, days, className }: MetricsDashboardProps) {
  const id = React.useId();
  const spring = useSettle();
  const reduced = useReducedMotion();
  const [ref, width] = useWidth();
  const [on, setOn] = React.useState(0);
  const [span, setSpan] = React.useState<"7" | "14" | "28">("28");
  const [at, setAt] = React.useState<number | null>(null);
  const cut = (v: number[]) => v.slice(-Number(span));
  const m = metrics[on]!;
  const [now, before, names] = [cut(m.now), cut(m.before), days.slice(-Number(span))];
  const height = width > 560 ? 320 : 230;
  const lines = ticks(Math.max(...now, ...before), 4);
  const top = lines.at(-1) || 1;
  const spot = (v: number, i: number) => [44 + (i / (now.length - 1)) * (width - 44), 8 + (1 - v / top) * (height - 34)] as const;
  const change = (x: DashboardMetric) => (mean(cut(x.now)) / (mean(cut(x.before)) || 1) - 1) * 100;
  const tone = (d: number, good: "up" | "down") => (Math.abs(d) < 0.05 ? "text-muted-foreground" : d > 0 === (good === "up") ? "text-success" : "text-destructive");
  const say = (d: number) => `${d < 0 ? "−" : "+"}${Math.abs(d).toFixed(1)}%`;
  const most = Math.max(...m.parts.map((p) => p.value), 1);
  return (
    <div data-slot="metrics-dashboard" className={cn("@container h-full w-full overflow-y-auto bg-ground text-sm text-fg", className)}>
      <header className="flex items-center justify-between gap-4 px-6 pt-5 pb-4">
        <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">{title}</h1>
        <Choice
          label="How far back"
          value={span}
          onValueChange={setSpan}
          options={[
            { value: "7", label: "Week" },
            { value: "14", label: "Two" },
            { value: "28", label: "Four" },
          ]}
        />
      </header>
      <div className="flex flex-col gap-3 px-3 pb-3">
        <div role="tablist" aria-label="Numbers" className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
          {metrics.map((x, i) => {
            const d = change(x);
            return (
              <button
                key={x.name}
                type="button"
                role="tab"
                aria-selected={on === i}
                aria-controls={`${id}-panel`}
                tabIndex={on === i ? 0 : -1}
                onClick={() => setOn(i)}
                onKeyDown={(e) => {
                  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                  if (!by) return;
                  const to = (i + by + metrics.length) % metrics.length;
                  setOn(to);
                  (e.currentTarget.parentElement?.children[to] as HTMLElement | undefined)?.focus();
                }}
                className={cn("relative cursor-pointer rounded-3xl border-0 p-5 text-left text-fg outline-none transition-[background-color,box-shadow] duration-200 focus-visible:shadow-[var(--focus-ring)]", on === i ? "bg-bg shadow-[var(--shadow-tactile-surface)]" : "bg-tray hover:bg-accent")}
              >
                {on === i ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute top-6 right-5 size-2 rounded-full bg-brand" /> : null}
                <span className="block text-[13px] text-muted-foreground">{x.name}</span>
                <span className="mt-1 block text-2xl leading-tight font-semibold tracking-[-0.035em] tabular-nums @4xl:text-3xl">{x.format(mean(cut(x.now)))}</span>
                <span className={cn("mt-0.5 block text-[13px] font-medium tabular-nums", tone(d, x.good))}>{say(d)}</span>
              </button>
            );
          })}
        </div>
        <div id={`${id}-panel`} role="tabpanel" className="grid gap-3 @3xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <section aria-label={`${m.name} by day`} className="min-w-0 rounded-3xl bg-bg p-5 shadow-[var(--shadow-tactile-surface)]">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="m-0 text-[15px] font-semibold tracking-[-0.01em]">{m.name}</h2>
              <Legend
                items={[
                  { label: "Now", color: "var(--chart-1)" },
                  { label: "Before", color: hue(3) },
                ]}
              />
            </div>
            <div
              ref={ref}
              onPointerMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const i = Math.round(((e.clientX - box.left - 44) / (box.width - 44)) * (now.length - 1));
                setAt(Math.min(now.length - 1, Math.max(0, i)));
              }}
              onPointerLeave={() => setAt(null)}
              className="relative mt-4"
            >
              <svg width={width} height={height} aria-hidden="true" className="block max-w-full overflow-visible text-xs">
                {lines.map((v) => (
                  <g key={v}>
                    <line x1="44" x2={width} y1={spot(v, 0)[1]} y2={spot(v, 0)[1]} stroke="var(--line)" />
                    <text x="0" y={spot(v, 0)[1]} dy="0.35em" className="fill-muted-foreground tabular-nums">
                      {m.format(v)}
                    </text>
                  </g>
                ))}
                {names.map((d, i) =>
                  i % Math.ceil(names.length / 5) === 0 ? (
                    <text key={d} x={spot(0, i)[0]} y={height - 2} textAnchor={i ? "middle" : "start"} className="fill-muted-foreground tabular-nums">
                      {d}
                    </text>
                  ) : null,
                )}
                <path d={curve(before.map(spot))} fill="none" stroke={hue(3)} strokeWidth="2" />
                <motion.path key={`${m.name}${span}`} d={curve(now.map(spot))} fill="none" stroke="var(--chart-1)" strokeWidth="2.5" strokeLinecap="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }} />
                {at === null ? null : (
                  <>
                    <line x1={spot(0, at)[0]} x2={spot(0, at)[0]} y1="0" y2={height - 26} stroke="var(--line-strong)" />
                    <circle cx={spot(now[at]!, at)[0]} cy={spot(now[at]!, at)[1]} r="5" fill="var(--chart-1)" stroke="var(--bg)" strokeWidth="2" />
                  </>
                )}
              </svg>
              <Tip open={at !== null} x={at === null ? 0 : spot(0, at)[0] / width} y={spot(now[at ?? 0] ?? 0, 0)[1]}>
                <span className="mb-1 block">{names[at ?? 0]}</span>
                <b className="block font-semibold text-fg tabular-nums">{m.format(now[at ?? 0] ?? 0)}</b>
                <span className="block tabular-nums">{m.format(before[at ?? 0] ?? 0)} before</span>
              </Tip>
              <Numbers caption={m.name} head={["", "Now", "Before"]} rows={names.map((d, i) => [d, m.format(now[i] ?? 0), m.format(before[i] ?? 0)])} />
            </div>
          </section>
          <section aria-label="Why it moved" className="flex flex-col rounded-3xl bg-bg p-5 shadow-[var(--shadow-tactile-surface)]">
            <h2 className="m-0 text-[15px] font-semibold tracking-[-0.01em]">Why it moved</h2>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p key={m.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} className="mt-2 mb-6 leading-relaxed text-pretty text-body">
                {m.why}
              </motion.p>
            </AnimatePresence>
            <ul className="m-0 mt-auto flex list-none flex-col gap-3.5 p-0">
              {m.parts.map((p, i) => (
                <li key={i}>
                  <span className="flex justify-between gap-3">
                    <span className="truncate">{p.label}</span>
                    <span className="flex gap-2 tabular-nums">
                      {m.format(p.value)}
                      <span className={cn("w-13 text-right text-[13px]", tone(p.change, m.good))}>{say(p.change)}</span>
                    </span>
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-accent">
                    <motion.span initial={false} animate={{ width: `${(p.value / most) * 100}%` }} transition={spring} className="block h-full rounded-full bg-chart-1" />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
