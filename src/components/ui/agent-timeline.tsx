"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TimelineSpan {
  id: string;
  name: string;
  /** Milliseconds from the start of the run. */
  start: number;
  ms: number;
  kind: "model" | "tool" | "wait";
  /** 0 for the run itself, 1 for its children, and so on. */
  depth?: number;
  detail?: string;
}

export interface AgentTimelineProps {
  /** Name of the run. */
  title: string;
  /** Each has a name, start, length in milliseconds and kind. */
  spans: TimelineSpan[];
  className?: string;
}

const KINDS = {
  model: { label: "Model", bar: "bg-chart-1" },
  tool: { label: "Tools", bar: "bg-chart-2" },
  wait: { label: "Waiting", bar: "bg-line-strong" },
} as const;

const time = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`);

/** Where the time went. Every call in a run, laid out on one clock. */
export function AgentTimeline({ title, spans, className }: AgentTimelineProps) {
  const spring = useSettle();
  const end = Math.max(...spans.map((s) => s.start + s.ms));
  const [picked, setPicked] = React.useState(
    // The slowest call is what people came to find.
    () => [...spans].filter((s) => s.depth).sort((a, b) => b.ms - a.ms)[0]?.id ?? spans[0]?.id,
  );
  const [pointed, setPointed] = React.useState<string | null>(null);
  const span = spans.find((s) => s.id === (pointed ?? picked)) ?? spans[0]!;
  const spent = (kind: TimelineSpan["kind"]) =>
    spans.filter((s) => s.kind === kind && s.depth).reduce((sum, s) => sum + s.ms, 0);

  return (
    <Panel data-slot="agent-timeline" className={cn("max-w-xl p-6", className)}>
      <PanelHead title={title} note={`${time(end)} from start to finish`} />
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px] text-body">
        {(Object.keys(KINDS) as TimelineSpan["kind"][]).map((kind) => (
          <li key={kind} className="flex items-center gap-2">
            <span className={cn("size-2.5 rounded-[3px]", KINDS[kind].bar)} />
            {KINDS[kind].label}
            <span className="text-muted-foreground tabular-nums">{time(spent(kind))}</span>
          </li>
        ))}
      </ul>

      <div className="relative mt-5" onPointerLeave={() => setPointed(null)}>
        <div aria-hidden="true" className="absolute inset-y-0 right-0 left-[38%] flex justify-between">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="w-px bg-line" />
          ))}
        </div>
        <ul className="relative m-0 list-none p-0">
          {spans.map((s) => {
            const on = s === span;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={s.id === picked}
                  aria-label={`${s.name}, ${KINDS[s.kind].label}, ${time(s.ms)}, from ${time(s.start)}`}
                  onClick={() => setPicked(s.id)}
                  onFocus={() => setPointed(s.id)}
                  onBlur={() => setPointed(null)}
                  onPointerEnter={() => setPointed(s.id)}
                  className="flex h-8 w-full cursor-pointer items-center rounded-lg border-0 bg-transparent p-0 text-left outline-none focus-visible:shadow-[var(--focus-ring)]"
                >
                  <span
                    className={cn("w-[38%] truncate pr-3 text-[13px] transition-colors", on ? "text-fg" : "text-body")}
                    style={{ paddingLeft: (s.depth ?? 0) * 12 }}
                  >
                    {s.name}
                  </span>
                  <span className="relative h-full flex-1">
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ ...spring, delay: (s.start / end) * 0.6 }}
                      style={{ left: `${(s.start / end) * 100}%`, width: `max(4px, ${(s.ms / end) * 100}%)` }}
                      className={cn(
                        "absolute top-2 h-4 origin-left rounded-[4px] transition-opacity duration-150",
                        KINDS[s.kind].bar,
                        !on && "opacity-55",
                      )}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div aria-hidden="true" className="mt-1.5 ml-[38%] flex justify-between text-[11px] text-muted-foreground tabular-nums">
          <span>0</span>
          <span>{time(Math.round(end / 2))}</span>
          <span>{time(end)}</span>
        </div>
      </div>

      <div className="mt-4 min-h-17 rounded-2xl bg-surface p-3.5">
        <p className="m-0 flex justify-between gap-4 font-medium">
          <span className="truncate">{span.name}</span>
          <span className="shrink-0 tabular-nums">{time(span.ms)}</span>
        </p>
        <p className="m-0 mt-0.5 truncate text-[13px] text-body">{span.detail ?? KINDS[span.kind].label}</p>
      </div>
    </Panel>
  );
}
