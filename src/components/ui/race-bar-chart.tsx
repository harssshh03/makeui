"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";

import { Btn, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RaceBarChartProps {
  /** One entry per runner, with a value for every step. */
  runners: { label: string; values: number[] }[];
  /** Names of the steps, such as years. */
  steps: string[];
  title: string;
  format?: (value: number) => string;
  /** Bars to show at once. */
  rows?: number;
  /** Runner drawn in full colour. */
  follow?: string;
  className?: string;
}

const LINE = 40;

/** Press play, or drag the years yourself. Each bar keeps its colour, whatever its place. */
export function RaceBarChart({ runners, steps, title, format = (v) => Math.round(v).toLocaleString("en-US"), rows = 6, follow, className }: RaceBarChartProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(0);
  const [play, setPlay] = React.useState(false);
  const last = steps.length - 1;

  React.useEffect(() => {
    if (!play) return;
    let frame = 0;
    let before = performance.now();
    const run = (now: number) => {
      const by = (now - before) / 900;
      before = now;
      setAt((n) => Math.min(last, n + by));
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [last, play]);
  if (play && at >= last) setPlay(false);

  const i = Math.floor(at);
  const part = at - i;
  const now = runners
    .map((r) => ({ label: r.label, value: (r.values[i] ?? 0) * (1 - part) + (r.values[Math.min(last, i + 1)] ?? 0) * part }))
    .sort((a, b) => b.value - a.value)
    .slice(0, rows);
  const top = now[0]?.value || 1;

  return (
    <figure data-slot="race-bar-chart" className={cn("m-0 w-full text-sm text-fg", className)}>
      <ol aria-label={`${title}, ${steps[Math.round(at)]}`} className="relative m-0 list-none p-0" style={{ height: rows * LINE }}>
        <AnimatePresence initial={false}>
          {now.map((r, place) => (
            <motion.li
              key={r.label}
              initial={{ opacity: 0, y: rows * LINE }}
              animate={{ opacity: 1, y: place * LINE }}
              exit={{ opacity: 0, y: rows * LINE }}
              transition={reduced ? still : { type: "spring", duration: 0.5, bounce: 0.1 }}
              className="absolute inset-x-0 flex h-8 items-center gap-3"
            >
              <span className="w-20 shrink-0 truncate text-right text-[13px] text-body">{r.label}</span>
              <span className="flex h-full min-w-0 flex-1 items-center gap-2.5">
                <span className={cn("h-6 shrink-0 rounded-r-[6px] rounded-l-[3px] bg-chart-1", follow && follow !== r.label && "opacity-35")} style={{ width: `${(r.value / top) * 78}%` }} />
                <span className="font-medium tabular-nums">{format(r.value)}</span>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      <div className="mt-4 flex items-center gap-3">
        <Btn
          tone="solid"
          aria-label={play ? "Pause" : "Play"}
          className="size-9 rounded-full p-0"
          onClick={() => {
            if (at >= last) setAt(0);
            setPlay(!play);
          }}
        >
          <Swap id={play ? "pause" : "play"}>{play ? <PauseIcon weight="fill" className="size-4" /> : <PlayIcon weight="fill" className="size-4" />}</Swap>
        </Btn>
        <input
          type="range"
          aria-label="Year"
          aria-valuetext={steps[Math.round(at)]}
          min={0}
          max={last}
          step={0.01}
          value={at}
          onChange={(e) => {
            setPlay(false);
            setAt(Number(e.target.value));
          }}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            setPlay(false);
            setAt(Math.min(last, Math.max(0, Math.round(at) + by)));
          }}
          style={{ background: `linear-gradient(to right, var(--chart-1) ${(at / last) * 100}%, var(--accent) 0)` }}
          className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full outline-none [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-chart-1 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-chart-1 [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:active:scale-110 focus-visible:[&::-webkit-slider-thumb]:scale-125"
        />
        <span className="w-14 text-right text-xl font-semibold tracking-tight tabular-nums">{steps[Math.round(at)]}</span>
      </div>
    </figure>
  );
}
