"use client";

import * as React from "react";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";

import { hue, useWidth, curve, ticks, Tip, Legend } from "@/components/ui/chart-kit";
import { Btn, Panel, PanelHead, Swap } from "@/components/ui/kit";

export interface TrainingRunProps {
  /** Name of the run. */
  title: string;
  /** Loss at each step so far. Lower is better. */
  loss: number[];
  /** The same on examples it has never seen. This one picks the best step. */
  check: number[];
  /** Real steps between two values. */
  every?: number;
  /** How many values there will be at the end. */
  total: number;
  running: boolean;
  /** Called by the pause button. */
  onRunningChange: (running: boolean) => void;
  /** Called to keep the model as it was at its best step. */
  onKeep?: (step: number) => void;
  className?: string;
}

/** The dot sits on the best step so far. If the lines drift apart after it, you can stop waiting. */
export function TrainingRun({ title, loss, check, every = 100, total, running, onRunningChange, onKeep, className }: TrainingRunProps) {
  const [ref, width] = useWidth();
  const [at, setAt] = React.useState<number | null>(null);
  const n = Math.min(loss.length, check.length);
  const best = check.slice(0, n).reduce((b, v, i) => (v < check[b]! ? i : b), 0);
  const high = 170;
  const axis = ticks(Math.max(...loss, ...check, 0.1), 3);
  const top = axis.at(-1) ?? 1;
  const x = (i: number) => 28 + (i / Math.max(1, total - 1)) * (width - 36);
  const y = (v: number) => 8 + (1 - v / top) * (high - 16);
  const line = (list: number[]) => curve(list.slice(0, n).map((v, i) => [x(i), y(v)] as const));
  const since = n - 1 - best;
  const show = at ?? best;
  const over = n >= total;
  const step = (i: number) => (i * every).toLocaleString("en-US");
  return (
    <Panel data-slot="training-run" className={className}>
      <PanelHead title={title} note={over ? "Finished" : `Step ${step(n - 1)} of ${step(total - 1)}`}>
        {over ? null : (
          <Btn size="icon" aria-label={running ? "Pause" : "Go on"} onClick={() => onRunningChange(!running)}>
            <Swap id={running ? "pause" : "play"}>{running ? <PauseIcon weight="fill" className="size-3.5" /> : <PlayIcon weight="fill" className="size-3.5" />}</Swap>
          </Btn>
        )}
      </PanelHead>
      <div
        ref={ref}
        className="relative mt-4 touch-pan-y"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left - 28) / (width - 36)) * (total - 1));
          setAt(i >= 0 && i < n ? i : null);
        }}
        onPointerLeave={() => setAt(null)}
      >
        <svg width={width} height={high} role="img" aria-label={`${title}. Best at step ${step(best)}, ${check[best]?.toFixed(2)}`} className="block overflow-visible" fill="none" strokeLinecap="round" strokeWidth="2.25">
          {axis.map((t) => (
            <g key={t}>
              <line x1="28" x2={width} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth="1" />
              <text x="0" y={y(t) + 4} className="fill-muted-foreground text-[11px] tabular-nums">
                {t}
              </text>
            </g>
          ))}
          <path d={line(loss)} stroke={hue(3)} />
          <path d={line(check)} stroke={hue(0)} />
          {at !== null ? <line x1={x(at)} x2={x(at)} y1="8" y2={high - 8} className="stroke-line-strong" strokeWidth="1.5" /> : null}
          <circle cx={x(show)} cy={y(check[show] ?? 0)} r="5.5" className="fill-brand" />
        </svg>
        <Tip open={at !== null} x={x(show) / width} y={y(Math.max(loss[show] ?? 0, check[show] ?? 0))}>
          <b className="block text-fg">Step {step(show)}</b>
          Seen {loss[show]?.toFixed(2)}, new {check[show]?.toFixed(2)}
        </Tip>
      </div>
      <Legend className="mt-3" items={[{ label: "Examples it learns from", color: hue(3) }, { label: "Examples it has never seen", color: hue(0) }]} />
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-surface py-2.5 pr-2.5 pl-3.5">
        <span role="status" className="min-w-0 flex-1 leading-snug">
          <span className="block font-medium tabular-nums">Best at step {step(best)}</span>
          <span className="block text-[13px] text-muted-foreground tabular-nums">{since > 5 ? `Nothing better in ${step(since)} steps` : "Still getting better"}</span>
        </span>
        <Btn onClick={() => onKeep?.(best * every)}>Keep that one</Btn>
      </div>
    </Panel>
  );
}
