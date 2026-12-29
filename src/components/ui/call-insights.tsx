"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Panel, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CallMoment {
  /** Seconds from the start. */
  at: number;
  /** One or two words: "Price". */
  label: string;
  /** What was said. */
  text: string;
  /** Good news, trouble, or neither. */
  mood?: "good" | "bad";
}

export interface CallInsightsProps {
  /** Who the call was with. */
  title: string;
  /** Two names: you first, then the other side. */
  people: [string, string];
  /** Length in seconds. */
  length: number;
  /** Who talked when, in seconds. 0 is the first name, 1 the second. */
  talk: { who: 0 | 1; from: number; to: number }[];
  /** The parts worth hearing, in order. */
  moments: CallMoment[];
  /** Where the needle is, in seconds. */
  at: number;
  /** Called when the needle is dragged or a moment is picked. */
  onAtChange: (at: number) => void;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const DOTS = { good: "bg-success", bad: "bg-chart-2", plain: "bg-fg" } as const;

/** Two lanes show who talked. The dots are the moments that matter. Drag, or pick one from the list. */
export function CallInsights({ title, people, length, talk, moments, at, onAtChange, className }: CallInsightsProps) {
  const spring = useSettle();
  const [held, setHeld] = React.useState(false);
  const now = moments.reduce((best, m, i) => (at >= m.at - 0.5 ? i : best), -1);
  const said = [0, 1].map((who) => talk.filter((t) => t.who === who).reduce((sum, t) => sum + t.to - t.from, 0));
  const part = Math.round((said[1]! / Math.max(1, said[0]! + said[1]!)) * 100);
  const to = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    onAtChange(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * length);
  };
  return (
    <Panel data-slot="call-insights" className={className}>
      <PanelHead title={title} note={`${people[1]} talked ${part}% of the time`}>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {clock(at)} / {clock(length)}
        </span>
      </PanelHead>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Place in the call"
        aria-valuemin={0}
        aria-valuemax={length}
        aria-valuenow={Math.round(at)}
        aria-valuetext={clock(at)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
          to(e);
        }}
        onPointerMove={(e) => held && to(e)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => {
          const by = { ArrowRight: 10, ArrowLeft: -10 }[e.key];
          if (!by) return;
          e.preventDefault();
          onAtChange(Math.max(0, Math.min(length, at + by)));
        }}
        className="group/call relative mt-5 h-17 cursor-pointer touch-none outline-none select-none"
      >
        {moments.map((m, i) => (
          <span key={m.at} aria-hidden="true" style={{ left: `${(m.at / length) * 100}%` }} className={cn("absolute top-0 size-2 -translate-x-1/2 rounded-full transition-[scale] duration-200", DOTS[m.mood ?? "plain"], i === now && "scale-150")} />
        ))}
        {talk.map((t, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={{ left: `${(t.from / length) * 100}%`, width: `max(3px, calc(${((t.to - t.from) / length) * 100}% - 2px))` }}
            className={cn("absolute h-4 rounded-[5px] transition-colors duration-150", t.who ? "top-11" : "top-5", t.from < at ? (t.who ? "bg-brand" : "bg-body") : "bg-line-strong")}
          />
        ))}
        <span aria-hidden="true" style={{ left: `${(at / length) * 100}%` }} className="absolute top-4 bottom-1 w-0.5 -translate-x-1/2 rounded-full bg-fg group-focus-visible/call:w-1" />
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-4 text-[13px] text-body">
        {people.map((p, i) => (
          <span key={p} className="flex items-center gap-2">
            <span className={cn("size-2.5 rounded-[3px]", i ? "bg-brand" : "bg-body")} />
            {p}
          </span>
        ))}
      </div>
      <ul className="-mx-2.5 m-0 mt-3 list-none p-0">
        {moments.map((m, i) => (
          <li key={m.at}>
            <button type="button" aria-current={i === now || undefined} onClick={() => onAtChange(m.at)} className="relative isolate flex w-full cursor-pointer items-start gap-3 rounded-2xl border-0 bg-transparent px-2.5 py-2 text-left text-sm text-fg outline-none hover:bg-surface focus-visible:bg-brand/12">
              {i === now ? <motion.span layoutId={`${title}-moment`} transition={spring} className="absolute inset-0 -z-10 rounded-2xl bg-surface" /> : null}
              <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-full", DOTS[m.mood ?? "plain"])} />
              <span className="min-w-0 flex-1 leading-snug">
                <span className="font-medium">{m.label}</span> <span className="text-body">{m.text}</span>
              </span>
              <span className="text-[13px] text-muted-foreground tabular-nums">{clock(m.at)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
