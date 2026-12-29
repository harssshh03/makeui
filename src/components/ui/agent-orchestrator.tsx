"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { Face, Glow, Mark, type MarkState, Panel, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface OrchestratorAgent {
  id: string;
  name: string;
  /** What it was asked to do. */
  task: string;
  state: MarkState;
  /** What it has so far. Shown when you pick it. */
  output?: string;
}

export interface AgentOrchestratorProps {
  /** Name of the agent that hands out the work. */
  lead: string;
  /** What they are all working towards. */
  goal: string;
  /** Each has an id, name, task and state. */
  agents: OrchestratorAgent[];
  className?: string;
}

/** A point on the curve from the lead (top middle) to an agent (bottom), in percent. */
function curve(end: number, t: number) {
  const u = 1 - t;
  const x = u ** 3 * 50 + 3 * u ** 2 * t * 50 + 3 * u * t ** 2 * end + t ** 3 * end;
  const y = 3 * u ** 2 * t * 55 + 3 * u * t ** 2 * 45 + t ** 3 * 100;
  return { left: `${x}%`, top: `${y}%` };
}
const STOPS = Array.from({ length: 13 }, (_, i) => i / 12);

/** One agent hands out the work, and the lines show who is still talking to it. */
export function AgentOrchestrator({ lead, goal, agents, className }: AgentOrchestratorProps) {
  const reduced = useReducedMotion();
  const [picked, setPicked] = React.useState<string | null>(null);
  const open = agents.find((a) => a.id === picked) ?? agents.find((a) => a.state === "working") ?? agents.at(-1);
  const done = agents.filter((a) => a.state === "done").length;
  const over = done === agents.length;

  return (
    <Panel data-slot="agent-orchestrator" className={cn("max-w-xl", className)}>
      <div className="mx-auto flex w-fit max-w-full items-center gap-3 rounded-2xl bg-surface p-2.5 pr-4">
        <Face name={lead} />
        <span className="min-w-0">
          <span className="block truncate font-medium">{goal}</span>
          <span className="block text-[13px] text-muted-foreground tabular-nums">
            {over ? "Everything is back" : `${lead}, ${done} of ${agents.length} back`}
          </span>
        </span>
      </div>

      <div aria-hidden="true" className="relative mx-0 h-16">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full">
          {agents.map((a, i) => {
            const end = ((i + 0.5) / agents.length) * 100;
            return (
              <path
                key={a.id}
                d={`M50 0C50 55 ${end} 45 ${end} 100`}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
                className={cn(
                  "transition-[stroke] duration-500",
                  a.state === "working" ? "stroke-brand/50" : a.state === "done" ? "stroke-success/50" : "stroke-line-strong",
                )}
              />
            );
          })}
        </svg>
        {reduced
          ? null
          : agents.map((a, i) => {
              if (a.state !== "working") return null;
              const points = STOPS.map((t) => curve(((i + 0.5) / agents.length) * 100, t));
              return (
                <motion.span
                  key={a.id}
                  animate={{ left: points.map((p) => p.left), top: points.map((p) => p.top) }}
                  transition={{ duration: 1.5, ease: "linear", repeat: Infinity, repeatType: "reverse", delay: i * 0.2 }}
                  className="absolute -mt-1 -ml-1 size-2 rounded-full bg-brand"
                />
              );
            })}
      </div>

      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${agents.length}, minmax(0, 1fr))` }}>
        {agents.map((a) => {
          const on = a.id === open?.id;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={on}
              onClick={() => setPicked(a.id)}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-2xl border-0 px-1.5 py-3 text-center outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                on ? "bg-accent" : "bg-surface hover:bg-accent",
              )}
            >
              <Mark state={a.state} />
              <span className="w-full truncate text-[13px] font-medium">{a.name}</span>
            </button>
          );
        })}
      </div>

      {open ? (
        <div className="mt-4 min-h-24 px-1" aria-live="polite">
          <Swap id={`${open.id}-${open.state}`} className="w-full [&>span]:block">
            <span className="block text-[13px] text-muted-foreground">
              {open.state === "working" ? <Glow>{open.task}</Glow> : open.task}
            </span>
            <span className="mt-1.5 block leading-relaxed text-body">
              {open.state === "waiting" ? "Waiting for its turn." : (open.output ?? "Nothing to show yet.")}
            </span>
          </Swap>
        </div>
      ) : null}
    </Panel>
  );
}
