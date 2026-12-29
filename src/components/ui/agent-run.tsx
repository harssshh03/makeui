"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CaretDownIcon, PauseIcon, PlayIcon, StopIcon } from "@phosphor-icons/react";

import { Btn, Fold, Glow, Mark, Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RunStep {
  id: string;
  /** What it is doing, in the present tense: "Reading 42 replies". */
  doing: string;
  /** The same thing once it is over: "Read 42 replies". */
  did: string;
  tool?: string;
  seconds?: number;
}

export interface AgentRunProps {
  /** What it was asked to do. */
  goal: string;
  /** Each says what it is doing, and what it did once it is over. */
  steps: RunStep[];
  /** Index of the current step. Equal to steps.length when finished. */
  current: number;
  /** Whole seconds since it started. */
  elapsed: number;
  /** Holds the bar still and shows the play button. */
  paused?: boolean;
  /** Called by the pause and play button. */
  onPausedChange?: (paused: boolean) => void;
  /** Called by the stop button. */
  onStop?: () => void;
  /** It was stopped before the end. */
  stopped?: boolean;
  /** Shown when it is finished. */
  result?: React.ReactNode;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** One agent at work. Says what it is doing right now, and keeps the rest a click away. */
export function AgentRun({
  goal,
  steps,
  current,
  elapsed,
  paused = false,
  onPausedChange,
  onStop,
  stopped = false,
  result,
  className,
}: AgentRunProps) {
  const spring = useSettle();
  const [open, setOpen] = React.useState(false);
  const over = current >= steps.length;
  const step = steps[current];
  const busy = !over && !stopped;

  return (
    <Panel data-slot="agent-run" className={cn("p-6", className)}>
      <div className="flex items-center justify-between gap-4 text-[13px] text-muted-foreground">
        <span className="min-w-0 truncate">{goal}</span>
        <span className="shrink-0 tabular-nums">{clock(elapsed)}</span>
      </div>

      <div className="mt-2 flex min-h-8 items-center gap-3">
        <h3 role="status" className="m-0 min-w-0 flex-1 text-xl leading-tight font-semibold tracking-[-0.02em]">
          <Swap id={over ? "over" : stopped ? "stopped" : paused ? "paused" : current}>
            {over ? "Finished" : stopped ? "Stopped" : paused ? "Paused" : <Glow>{step?.doing}</Glow>}
          </Swap>
        </h3>
        {busy ? (
          <span className="flex gap-1">
            <Btn size="icon" aria-label={paused ? "Resume" : "Pause"} onClick={() => onPausedChange?.(!paused)}>
              <Swap id={paused ? "play" : "pause"}>
                {paused ? (
                  <PlayIcon weight="fill" className="size-3.5" aria-hidden="true" />
                ) : (
                  <PauseIcon weight="fill" className="size-3.5" aria-hidden="true" />
                )}
              </Swap>
            </Btn>
            <Btn size="icon" aria-label="Stop" onClick={onStop}>
              <StopIcon weight="fill" className="size-3.5" aria-hidden="true" />
            </Btn>
          </span>
        ) : null}
      </div>

      <div aria-hidden="true" className="mt-5 flex gap-1.5">
        {steps.map((s, i) => (
          <span key={s.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-accent">
            <motion.span
              initial={false}
              animate={{ scaleX: i < current ? 1 : i === current && busy ? 0.55 : 0 }}
              transition={i === current && !paused ? { duration: 2.4, ease: [0.2, 0.6, 0.3, 1] } : spring}
              className={cn("block h-full origin-left rounded-full", over ? "bg-success" : "bg-brand")}
            />
          </span>
        ))}
      </div>

      <Fold open={over && Boolean(result)} className="pt-5">
        {result}
      </Fold>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-4 -mb-1 flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent p-0 text-[13px] font-medium text-body outline-none transition-colors hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
      >
        {open ? "Hide the work" : "Show the work"}
        <CaretDownIcon
          weight="bold"
          aria-hidden="true"
          className={cn("size-3 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>
      <Fold open={open}>
        <ol className="m-0 list-none space-y-2.5 p-0 pt-3">
          {steps.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 text-[13px]">
              <Mark
                state={i < current ? "done" : i === current ? (stopped ? "failed" : paused ? "paused" : "working") : "waiting"}
                className="size-4.5"
              />
              <span className={cn("min-w-0 flex-1 truncate", i > current ? "text-muted-foreground" : "text-body")}>
                {i < current ? s.did : s.doing}
              </span>
              {s.tool ? <span className="font-mono text-xs text-muted-foreground">{s.tool}</span> : null}
              <span className="w-8 text-right text-xs text-muted-foreground tabular-nums">
                {i < current && s.seconds ? `${s.seconds}s` : ""}
              </span>
            </li>
          ))}
        </ol>
      </Fold>
    </Panel>
  );
}
