"use client";

import * as React from "react";

import { gloss, scrolls } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface WeekEvent {
  id: string;
  title: string;
  /** 0 is Monday. */
  day: number;
  /** Hours, such as 9.5 for half past nine. */
  from: number;
  to: number;
  tone?: 0 | 1 | 2;
  /** A small icon or logo in the corner, when there is room for it. */
  mark?: React.ReactNode;
}

export interface WeekCalendarProps {
  events: WeekEvent[];
  onChange: (events: WeekEvent[]) => void;
  /** Monday of the week. */
  monday: Date;
  /** Day and hour, to draw the line. */
  now?: { day: number; hour: number };
  /** First and last hour. */
  hours?: [number, number];
  className?: string;
}

const ROW = 52;
const GUTTER = 48;
const TONE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];
const clock = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

type Grab = { id: string; kind: "move" | "end" | "new"; x: number; y: number; start: WeekEvent };

/** Drag over empty time to make a plan, drag a plan to move it, pull its lower edge to make it longer. */
export function WeekCalendar({ events, onChange, monday, now, hours = [8, 19], className }: WeekCalendarProps) {
  const [first, last] = hours;
  const area = React.useRef<HTMLDivElement>(null);
  const [grab, setGrab] = React.useState<Grab | null>(null);
  const [on, setOn] = React.useState<string | null>(null);
  const [name, setName] = React.useState<string | null>(null);
  const edit = (id: string, next: Partial<WeekEvent>) => onChange(events.map((e) => (e.id === id ? { ...e, ...next } : e)));
  const drop = (id: string) => onChange(events.filter((e) => e.id !== id));
  const snap = (h: number) => Math.round(h * 4) / 4;
  const day = (n: number) => new Date(monday.getTime() + n * 86_400_000);

  // Plans that overlap share the width of the day.
  const lanes = new Map<string, { lane: number; of: number }>();
  for (let d = 0; d < 7; d++) {
    const mine = events.filter((e) => e.day === d).sort((a, b) => a.from - b.from || b.to - a.to);
    let group: WeekEvent[] = [];
    let end = -1;
    const close = () => {
      const ends: number[] = [];
      const lane = group.map((e) => {
        const free = ends.findIndex((x) => x <= e.from);
        const k = free < 0 ? ends.length : free;
        ends[k] = e.to;
        return k;
      });
      group.forEach((e, i) => lanes.set(e.id, { lane: lane[i]!, of: ends.length }));
    };
    for (const e of mine) {
      if (group.length && e.from >= end) {
        close();
        group = [];
        end = -1;
      }
      group.push(e);
      end = Math.max(end, e.to);
    }
    close();
  }

  const move = (e: React.PointerEvent) => {
    const box = area.current?.getBoundingClientRect();
    if (!grab || !box) return;
    const { start, kind } = grab;
    const dy = snap((e.clientY - grab.y) / ROW);
    if (kind === "move") {
      const dx = Math.round((e.clientX - grab.x) / (box.width / 7));
      const long = start.to - start.from;
      const from = Math.min(last - long, Math.max(first, start.from + dy));
      edit(start.id, { day: Math.min(6, Math.max(0, start.day + dx)), from, to: from + long });
    } else edit(start.id, { to: Math.min(last, Math.max(start.from + 0.25, start.to + dy)) });
  };
  const release = () => {
    if (grab?.kind === "new") setName(grab.id);
    setGrab(null);
  };

  return (
    <div data-slot="week-calendar" className={cn("@container flex h-full w-full flex-col bg-ground text-sm text-fg", grab && "select-none", className)}>
      <header className="flex items-baseline justify-between px-6 pt-5 pb-3">
        <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">
          {day(0).toLocaleDateString("en-GB", { day: "numeric", timeZone: "UTC" })} to {day(6).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}
        </h1>
        <span className="text-[13px] text-muted-foreground tabular-nums">{events.reduce((n, e) => n + e.to - e.from, 0)} hours planned</span>
      </header>
      <div className={cn("mx-3 mb-3 min-h-0 flex-1 overflow-auto rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]", scrolls)}>
        <div className="min-w-[40rem]">
          <div className="sticky top-0 z-20 flex bg-bg pt-2 pb-1" style={{ paddingLeft: GUTTER }}>
            {Array.from({ length: 7 }, (_, d) => (
              <span key={d} className="flex flex-1 items-center justify-center gap-1.5 text-[13px] text-muted-foreground">
                {day(d).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}
                <span className={cn("grid size-7 place-items-center rounded-full font-medium tabular-nums", now?.day === d ? "bg-fg text-bg" : "text-fg")}>{day(d).getUTCDate()}</span>
              </span>
            ))}
          </div>
          <div className="relative mt-2 mb-3" style={{ height: (last - first) * ROW }}>
            {Array.from({ length: last - first }, (_, i) => (
              <div key={i} className="absolute inset-x-0 flex items-start" style={{ top: i * ROW }}>
                <span className="w-12 -translate-y-1/2 pr-3 text-right text-xs text-muted-foreground tabular-nums">{i ? `${first + i}:00` : ""}</span>
                <span className="h-px flex-1 bg-line" />
              </div>
            ))}
            <div
              ref={area}
              onPointerDown={(e) => {
                if (e.target !== e.currentTarget || e.button || e.pointerType === "touch") return;
                const box = e.currentTarget.getBoundingClientRect();
                const from = snap((e.clientY - box.top) / ROW - 0.125) + first;
                const fresh: WeekEvent = { id: `new-${events.length}-${from}`, title: "", day: Math.floor(((e.clientX - box.left) / box.width) * 7), from, to: Math.min(last, from + 0.5), tone: 0 };
                e.currentTarget.setPointerCapture(e.pointerId);
                onChange([...events.filter((x) => x.title), fresh]);
                setOn(fresh.id);
                setGrab({ id: fresh.id, kind: "new", x: e.clientX, y: e.clientY, start: fresh });
              }}
              onPointerMove={move}
              onPointerUp={release}
              onPointerCancel={release}
              className="absolute inset-y-0 right-2 cursor-cell"
              style={{ left: GUTTER }}
            >
              {now ? (
                <span aria-hidden="true" className="pointer-events-none absolute z-10 h-0.5 rounded-full bg-destructive before:absolute before:-top-[3px] before:-left-1 before:size-2 before:rounded-full before:bg-destructive" style={{ top: (now.hour - first) * ROW - 1, left: `${(now.day / 7) * 100}%`, width: `${100 / 7}%` }} />
              ) : null}
              {events.map((e) => {
                const { lane, of } = lanes.get(e.id) ?? { lane: 0, of: 1 };
                const held = grab?.id === e.id;
                const tall = (e.to - e.from) * ROW;
                return (
                  <div
                    key={e.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${e.title || "New plan"}, ${day(e.day).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" })}, ${clock(e.from)} to ${clock(e.to)}`}
                    onFocus={() => setOn(e.id)}
                    onPointerDown={(ev) => {
                      if (ev.button || name === e.id) return;
                      const box = ev.currentTarget.getBoundingClientRect();
                      ev.currentTarget.setPointerCapture(ev.pointerId);
                      setOn(e.id);
                      setGrab({ id: e.id, kind: box.bottom - ev.clientY < 9 ? "end" : "move", x: ev.clientX, y: ev.clientY, start: e });
                    }}
                    onDoubleClick={() => setName(e.id)}
                    onKeyDown={(ev) => {
                      if (ev.target !== ev.currentTarget) return;
                      if (ev.key === "Enter") return setName(e.id);
                      if (ev.key === "Delete" || ev.key === "Backspace") return drop(e.id);
                      const side = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
                      const down = { ArrowUp: -0.25, ArrowDown: 0.25 }[ev.key];
                      if (!side && !down) return;
                      ev.preventDefault();
                      if (side) edit(e.id, { day: Math.min(6, Math.max(0, e.day + side)) });
                      else if (ev.shiftKey) edit(e.id, { to: Math.min(last, Math.max(e.from + 0.25, e.to + down!)) });
                      else if (e.from + down! >= first && e.to + down! <= last) edit(e.id, { from: e.from + down!, to: e.to + down! });
                    }}
                    style={{ "--c": TONE[e.tone ?? 0], left: `calc(${((e.day + lane / of) / 7) * 100}% + 2px)`, width: `calc(${100 / 7 / of}% - 6px)`, top: (e.from - first) * ROW + 2, height: tall - 5 } as React.CSSProperties}
                    className={cn(
                      "absolute touch-none overflow-hidden rounded-2xl pr-2 pl-3 text-xs leading-tight outline-none transition-[top,left,width,height,scale,filter] duration-150 ease-out hover:brightness-[1.03] motion-reduce:transition-none",
                      gloss,
                      held ? "z-20 scale-[1.03] cursor-grabbing" : on === e.id ? "z-10 cursor-grab" : "cursor-grab",
                      tall < 34 ? "flex items-center gap-1.5 rounded-full" : "pt-2",
                    )}
                  >
                    {name === e.id ? (
                      <input
                        autoFocus
                        aria-label="Name of the plan"
                        placeholder="What is it?"
                        defaultValue={e.title}
                        onPointerDown={(ev) => ev.stopPropagation()}
                        onKeyDown={(ev) => {
                          if (ev.key === "Enter") ev.currentTarget.blur();
                          if (ev.key === "Escape") {
                            setName(null);
                            if (!e.title) drop(e.id);
                          }
                        }}
                        onBlur={(ev) => {
                          const title = ev.currentTarget.value.trim();
                          setName(null);
                          if (title) edit(e.id, { title });
                          else if (!e.title) drop(e.id);
                        }}
                        className="w-full border-0 bg-transparent p-0 text-xs font-semibold text-fg outline-none placeholder:text-muted-foreground"
                      />
                    ) : (
                      <span className="block truncate font-semibold">{e.title || "New plan"}</span>
                    )}
                    <span className="block truncate text-body tabular-nums">
                      {clock(e.from)}
                      {tall < 34 ? "" : ` to ${clock(e.to)}`}
                    </span>
                    {e.mark && of === 1 && tall > 70 ? <span className="pointer-events-none absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-bg shadow-[0_1px_3px_rgb(20_20_50/.14)] [&_svg]:size-4">{e.mark}</span> : null}
                    <span className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
