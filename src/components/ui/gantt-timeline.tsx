"use client";

import * as React from "react";

import { Choice, Face, gloss, scrolls } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface GanttTask {
  id: string;
  name: string;
  group: string;
  who: string;
  /** Days from the first day on the board. */
  start: number;
  days: number;
  /** How much is done, 0 to 1. */
  done: number;
}

export interface GanttTimelineProps {
  title: string;
  tasks: GanttTask[];
  onChange: (tasks: GanttTask[]) => void;
  /** First day on the board, a Monday. */
  from: Date;
  weeks: number;
  /** Today, counted from the first day. */
  today: number;
  className?: string;
}

const HUES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];
const DAY = 86_400_000;

/** Drag a bar to move it, or its right edge to give it more time. With the keyboard: arrows, and Shift to stretch. */
export function GanttTimeline({ title, tasks, onChange, from, weeks, today, className }: GanttTimelineProps) {
  const [wide, setWide] = React.useState(28);
  const [grab, setGrab] = React.useState<{ id: string; edge: boolean; x: number; start: number; days: number } | null>(null);
  const total = weeks * 7;
  const groups = [...new Set(tasks.map((t) => t.group))];
  const say = (n: number) => new Date(from.getTime() + n * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const edit = (id: string, start: number, days: number) => {
    const s = Math.max(0, Math.min(total - 1, start));
    onChange(tasks.map((t) => (t.id === id ? { ...t, start: s, days: Math.max(1, Math.min(total - s, days)) } : t)));
  };
  return (
    <div data-slot="gantt-timeline" className={cn("@container flex h-full w-full flex-col bg-ground text-sm text-fg", className)}>
      <header className="flex items-center justify-between gap-4 px-6 pt-5 pb-4">
        <div>
          <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">{title}</h1>
          <p className="m-0 text-[13px] text-muted-foreground tabular-nums">
            {say(0)} to {say(total - 1)}
          </p>
        </div>
        <Choice
          label="How close"
          value={wide > 24 ? "days" : "weeks"}
          onValueChange={(v) => setWide(v === "days" ? 28 : 15)}
          options={[
            { value: "days", label: "Days" },
            { value: "weeks", label: "Weeks" },
          ]}
        />
      </header>
      <div className={cn("mx-3 mb-3 min-h-0 flex-1 overflow-auto rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]", scrolls)}>
        <div className="relative" style={{ width: `calc(var(--names) + ${total * wide}px)`, "--names": "clamp(8rem, 26cqw, 14rem)" } as React.CSSProperties}>
          <div className="sticky top-0 z-20 flex h-11 bg-bg">
            <span className="sticky left-0 z-10 w-(--names) shrink-0 bg-bg" />
            {Array.from({ length: weeks }, (_, w) => (
              <span key={w} className="flex items-center text-[13px] text-muted-foreground tabular-nums" style={{ width: wide * 7 }}>
                {say(w * 7)}
              </span>
            ))}
          </div>
          {/* Weekends are a little darker, today is a line. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 top-11 left-(--names)">
            {Array.from({ length: weeks }, (_, w) => (
              <span key={w} className="absolute inset-y-0 rounded-lg bg-accent/60" style={{ left: (w * 7 + 5) * wide, width: wide * 2 }} />
            ))}
            <span className="absolute inset-y-0 w-0.5 rounded-full bg-brand" style={{ left: (today + 0.5) * wide }} />
          </div>
          {groups.map((g, k) => (
            <section key={g} aria-label={g}>
              <h2 className="sticky left-0 m-0 w-fit px-5 pt-3 pb-1 text-[13px] font-normal text-muted-foreground">{g}</h2>
              {tasks
                .filter((t) => t.group === g)
                .map((t) => {
                  const held = grab?.id === t.id;
                  return (
                    <div key={t.id} className="flex h-11 items-center">
                      <span className="sticky left-0 z-10 flex h-full w-(--names) shrink-0 items-center gap-2.5 bg-bg pr-2 pl-5">
                        <span className="truncate font-medium">{t.name}</span>
                      </span>
                      <span className="relative h-full flex-1">
                        <span
                          role="slider"
                          tabIndex={0}
                          aria-label={`${t.name}, ${t.who}`}
                          aria-valuemin={0}
                          aria-valuemax={total}
                          aria-valuenow={t.start}
                          aria-valuetext={`${say(t.start)} to ${say(t.start + t.days - 1)}, ${t.days} days`}
                          onPointerDown={(e) => {
                            const box = e.currentTarget.getBoundingClientRect();
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setGrab({ id: t.id, edge: box.right - e.clientX < 12, x: e.clientX, start: t.start, days: t.days });
                          }}
                          onPointerMove={(e) => {
                            if (!held || !grab) return;
                            const by = Math.round((e.clientX - grab.x) / wide);
                            if (grab.edge) edit(t.id, grab.start, grab.days + by);
                            else edit(t.id, grab.start + by, grab.days);
                          }}
                          onPointerUp={() => setGrab(null)}
                          onPointerCancel={() => setGrab(null)}
                          onKeyDown={(e) => {
                            const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                            if (!by) return;
                            e.preventDefault();
                            if (e.shiftKey) edit(t.id, t.start, t.days + by);
                            else edit(t.id, t.start + by, t.days);
                          }}
                          style={{ "--c": HUES[k % 3], left: t.start * wide, width: t.days * wide } as React.CSSProperties}
                          className={cn(
                            "absolute top-1 h-9 touch-none overflow-hidden rounded-full outline-none transition-[left,width,scale,filter] duration-150 ease-out hover:brightness-[1.03] focus-visible:brightness-95 motion-reduce:transition-none",
                            gloss,
                            held ? "z-10 scale-[1.03] cursor-grabbing" : "cursor-grab",
                          )}
                        >
                          <span className="absolute inset-y-0 left-0 rounded-full bg-(--c) opacity-30" style={{ width: `${t.done * 100}%` }} />
                          <span className="absolute inset-y-0 left-3.5 flex items-center text-xs font-medium whitespace-nowrap tabular-nums">{held ? `${say(t.start)}, ${t.days} d` : t.days * wide > 60 ? `${Math.round(t.done * 100)}%` : ""}</span>
                          {t.days * wide > 44 ? <Face name={t.who} className="pointer-events-none absolute top-1/2 right-1 size-6.5 -translate-y-1/2 text-[10px] shadow-[0_0_0_2px_var(--bg)]" /> : null}
                          <span className="absolute inset-y-0 right-0 w-3 cursor-ew-resize" />
                        </span>
                      </span>
                    </div>
                  );
                })}
            </section>
          ))}
          <div className="h-4" />
        </div>
      </div>
    </div>
  );
}
