"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";

import { Btn, gloss, scrolls, settle, still } from "@/components/ui/kit";
import { UndoToast } from "@/components/ui/undo-toast";
import { cn } from "@/lib/utils";

export interface WeekEvent {
  id: string;
  title: string;
  /** 0 is Monday. */
  day: number;
  /** How many days it runs, side by side. One when you leave it out. */
  days?: number;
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

/** What you hold: the whole plan, one of its edges, or a new one. */
type Edge = "end" | "left" | "right";
type Grab = { id: string; kind: "move" | "new" | Edge; x: number; y: number; start: WeekEvent };
const long = (e: WeekEvent) => e.days ?? 1;
const meet = (a: WeekEvent, b: WeekEvent) => a.from < b.to && b.from < a.to && a.day < b.day + long(b) && b.day < a.day + long(a);

/**
 * Drag over empty time to make a plan, drag a plan to move it, pull its lower edge to make it longer, and pull a side to run it over more days.
 * Press a plan to give it another colour or name, or to delete it. The Delete key does that too, and there is always a way back.
 */
export function WeekCalendar({ events, onChange, monday, now, hours = [8, 19], className }: WeekCalendarProps) {
  const [first, last] = hours;
  const quick = useReducedMotion() ? still : settle;
  const area = React.useRef<HTMLDivElement>(null);
  const [grab, setGrab] = React.useState<Grab | null>(null);
  /** While a side is pulled it follows the hand, in days. It snaps when you let go. */
  const [pull, setPull] = React.useState<{ left: number; right: number } | null>(null);
  const [on, setOn] = React.useState<string | null>(null);
  const [name, setName] = React.useState<string | null>(null);
  /** The plan that was deleted last, and where it stood, for as long as it can come back. */
  const [gone, setGone] = React.useState<{ plan: WeekEvent; at: number } | null>(null);
  const edit = (id: string, next: Partial<WeekEvent>) => onChange(events.map((e) => (e.id === id ? { ...e, ...next } : e)));
  const drop = (id: string) => onChange(events.filter((e) => e.id !== id));
  const remove = (plan: WeekEvent) => {
    setGone({ plan, at: events.indexOf(plan) });
    setOn(null);
    drop(plan.id);
  };
  const undo = () => {
    if (!gone) return;
    const all = [...events];
    all.splice(gone.at, 0, gone.plan);
    onChange(all);
    setOn(gone.plan.id);
    setGone(null);
  };
  // Pressing anywhere else puts the tools away.
  React.useEffect(() => {
    if (!on) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-plan], [data-tools]")) setOn(null);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [on]);
  const snap = (h: number) => Math.round(h * 4) / 4;
  const day = (n: number) => new Date(monday.getTime() + n * 86_400_000);
  const called = (n: number, weekday: "long" | "short") => day(n).toLocaleDateString("en-GB", { weekday, timeZone: "UTC" });

  // A plan over several days lies below. What happens on top of it steps to the side, so both can be read.
  const wide = events.filter((e) => long(e) > 1);
  const below = (e: WeekEvent) => wide.filter((w) => w.id !== e.id && meet(w, e) && (long(e) === 1 || wide.indexOf(w) < wide.indexOf(e))).length;

  // Plans that overlap share the width of the day.
  const lanes = new Map<string, { lane: number; of: number; aside: number }>();
  for (let d = 0; d < 7; d++) {
    const mine = events.filter((e) => e.day === d && long(e) === 1).sort((a, b) => a.from - b.from || b.to - a.to);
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
      const aside = group.some(below) ? 0.4 : 0;
      group.forEach((e, i) => lanes.set(e.id, { lane: lane[i]!, of: ends.length, aside }));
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
    // Measured on the screen, so it also holds when the calendar is shown smaller.
    const dy = snap((e.clientY - grab.y) / (box.height / (last - first)));
    const dx = (e.clientX - grab.x) / (box.width / 7);
    const to = Math.min(last, Math.max(start.from + 0.25, start.to + dy));
    const stop = start.day + long(start);
    if (kind === "move") {
      const tall = start.to - start.from;
      const from = Math.min(last - tall, Math.max(first, start.from + dy));
      edit(start.id, { day: Math.min(7 - long(start), Math.max(0, start.day + Math.round(dx))), from, to: from + tall });
    } else if (kind === "right") {
      const right = Math.min(7, Math.max(start.day + 0.45, stop + dx));
      setPull({ left: start.day, right });
      edit(start.id, { days: Math.max(1, Math.round(right - start.day)) });
    } else if (kind === "left") {
      const left = Math.max(0, Math.min(stop - 0.45, start.day + dx));
      const from = Math.min(stop - 1, Math.round(left));
      setPull({ left, right: stop });
      edit(start.id, { day: from, days: stop - from });
    } else if (kind === "new") {
      const here = Math.min(6, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * 7)));
      edit(start.id, { to, day: Math.min(here, start.day), days: Math.abs(here - start.day) + 1 });
    } else edit(start.id, { to });
  };
  const release = () => {
    if (grab?.kind === "new") setName(grab.id);
    setGrab(null);
    setPull(null);
  };
  const busy = grab ? events.find((e) => e.id === grab.id) : undefined;
  const covers = (d: number) => Boolean(busy && d >= busy.day && d < busy.day + long(busy));

  return (
    <div
      data-slot="week-calendar"
      onKeyDown={(e) => {
        if (!gone || e.key !== "z" || !(e.ctrlKey || e.metaKey) || e.target instanceof HTMLInputElement) return;
        e.preventDefault();
        undo();
      }}
      className={cn("@container relative flex h-full w-full flex-col bg-ground text-sm text-fg", grab && "select-none", className)}
    >
      <header className="flex items-baseline justify-between px-6 pt-5 pb-3">
        <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">
          {day(0).toLocaleDateString("en-GB", { day: "numeric", timeZone: "UTC" })} to {day(6).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}
        </h1>
        <span className="text-[13px] text-muted-foreground tabular-nums">{events.reduce((n, e) => n + (e.to - e.from) * long(e), 0)} hours planned</span>
      </header>
      <div className={cn("mx-3 mb-3 min-h-0 flex-1 overflow-auto rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]", scrolls)}>
        <div className="min-w-[40rem]">
          <div className="sticky top-0 z-20 flex bg-bg pt-2 pb-1" style={{ paddingLeft: GUTTER }}>
            {Array.from({ length: 7 }, (_, d) => (
              <span key={d} className={cn("flex flex-1 items-center justify-center gap-1.5 text-[13px] transition-colors duration-150", covers(d) ? "text-fg" : "text-muted-foreground")}>
                {called(d, "short")}
                <span className={cn("grid size-7 place-items-center rounded-full font-medium tabular-nums", now?.day === d ? "bg-destructive text-bg" : "text-fg")}>{day(d).getUTCDate()}</span>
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
                const from = snap((e.clientY - box.top) / (box.height / (last - first)) - 0.125) + first;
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
              {/* The days the plan in your hand lands on. */}
              {Array.from({ length: 7 }, (_, d) => (
                <span key={d} aria-hidden="true" style={{ left: `${(d / 7) * 100}%` }} className={cn("pointer-events-none absolute -top-2 bottom-0 w-[calc(100%/7)] rounded-2xl bg-accent/70 transition-opacity duration-150", covers(d) ? "opacity-100" : "opacity-0")} />
              ))}
              {now ? (
                <span aria-hidden="true" className="pointer-events-none absolute z-10 h-0.5 rounded-full bg-destructive before:absolute before:-top-[3px] before:-left-1 before:size-2 before:rounded-full before:bg-destructive" style={{ top: (now.hour - first) * ROW - 1, left: `${(now.day / 7) * 100}%`, width: `${100 / 7}%` }} />
              ) : null}
              <AnimatePresence initial={false}>
                {events.map((e) => {
                  const { lane, of, aside } = lanes.get(e.id) ?? { lane: 0, of: 1, aside: Math.min(0.36, below(e) * 0.12) };
                  const held = grab?.id === e.id;
                  const tall = (e.to - e.from) * ROW;
                  const span = long(e);
                  const pulled = held ? pull : null;
                  const left = pulled ? pulled.left : e.day + aside + ((1 - aside) * lane) / of;
                  const size = pulled ? pulled.right - pulled.left : span > 1 ? span - aside : (1 - aside) / of;
                  const tight = of > 1 || (aside > 0 && span === 1);
                  const days = span > 1 ? `${called(e.day, "short")} to ${called(e.day + span - 1, "short")}` : "";
                  const up = e.from - first >= 0.95;
                  const under = last - e.to >= 0.95;
                  return (
                    <React.Fragment key={e.id}>
                      <motion.div
                        data-plan=""
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={quick}
                        role="button"
                        tabIndex={0}
                        aria-label={`${e.title || "New plan"}, ${called(e.day, "long")}${span > 1 ? ` to ${called(e.day + span - 1, "long")}` : ""}, ${clock(e.from)} to ${clock(e.to)}`}
                        onFocus={() => setOn(e.id)}
                        onPointerDown={(ev) => {
                          if (ev.button || name === e.id) return;
                          ev.currentTarget.setPointerCapture(ev.pointerId);
                          setOn(e.id);
                          setGrab({ id: e.id, kind: ((ev.target as HTMLElement).dataset.edge as Edge | undefined) ?? "move", x: ev.clientX, y: ev.clientY, start: e });
                        }}
                        onDoubleClick={() => setName(e.id)}
                        onKeyDown={(ev) => {
                          if (ev.target !== ev.currentTarget) return;
                          if (ev.key === "Enter") return setName(e.id);
                          if (ev.key === "Delete" || ev.key === "Backspace") return remove(e);
                          if (ev.key === "Escape") return setOn(null);
                          const side = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
                          const down = { ArrowUp: -0.25, ArrowDown: 0.25 }[ev.key];
                          if (!side && !down) return;
                          ev.preventDefault();
                          if (side && ev.shiftKey) edit(e.id, { days: Math.min(7 - e.day, Math.max(1, span + side)) });
                          else if (side) edit(e.id, { day: Math.min(7 - span, Math.max(0, e.day + side)) });
                          else if (ev.shiftKey) edit(e.id, { to: Math.min(last, Math.max(e.from + 0.25, e.to + down!)) });
                          else if (e.from + down! >= first && e.to + down! <= last) edit(e.id, { from: e.from + down!, to: e.to + down! });
                        }}
                        style={{ "--c": TONE[e.tone ?? 0], left: `calc(${(left / 7) * 100}% + 2px)`, width: `calc(${(size / 7) * 100}% - 6px)`, top: (e.from - first) * ROW + 2, height: tall - 5 } as React.CSSProperties}
                        className={cn(
                          "group/plan absolute touch-none overflow-hidden rounded-2xl text-xs leading-tight outline-none transition-[top,left,width,height,scale,filter] duration-200 ease-[cubic-bezier(.2,0,0,1)] hover:brightness-[1.03] motion-reduce:transition-none",
                          tight ? "pr-1 pl-2" : "pr-2 pl-2.5",
                          gloss,
                          // Under the hand it moves with the hand, and does not lag behind.
                          pulled && "transition-none",
                          held ? cn("z-20", pulled ? "cursor-ew-resize" : "scale-[1.03] cursor-grabbing") : cn("cursor-grab", on === e.id ? "z-10" : span === 1 && "z-1"),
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
                          <span className={cn("font-semibold", tall > 90 ? "line-clamp-2" : "block truncate")}>{e.title || "New plan"}</span>
                        )}
                        <span className={cn("text-body tabular-nums", tall > 90 ? "line-clamp-2" : "block truncate")}>
                          {tall < 34 || tight ? clock(e.from) : `${clock(e.from)} to ${clock(e.to)}`}
                          {days ? `, ${days}` : ""}
                        </span>
                        {e.mark && of === 1 && tall > 70 ? <span className="pointer-events-none absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-bg shadow-[0_1px_3px_rgb(20_20_50/.14)] [&_svg]:size-4">{e.mark}</span> : null}
                        {/* The edges to pull. Their grips show when you point at the plan. */}
                        {(["end", "left", "right"] as const).map((edge) => (
                          <span
                            key={edge}
                            data-edge={edge}
                            className={cn(
                              "absolute grid place-items-center before:pointer-events-none before:rounded-full before:bg-[color-mix(in_oklab,var(--c)_75%,var(--fg))] before:opacity-0 before:transition-[opacity,scale] before:duration-150 group-hover/plan:before:opacity-45 group-focus-visible/plan:before:opacity-45 hover:before:scale-125 hover:before:opacity-90",
                              edge === "end" ? "inset-x-3 bottom-0 h-2 cursor-ns-resize before:h-0.75 before:w-5" : "inset-y-0 w-2.5 cursor-ew-resize before:h-4 before:max-h-[60%] before:w-0.75",
                              edge === "left" && "left-0",
                              edge === "right" && "right-0",
                              held && grab?.kind === edge && "before:opacity-90!",
                            )}
                          />
                        ))}
                      </motion.div>
                      {on === e.id && !grab && name !== e.id ? (
                        <motion.div
                          data-tools=""
                          role="toolbar"
                          aria-label={`Change ${e.title || "this plan"}`}
                          initial={{ opacity: 0, scale: 0.92, y: up ? 6 : -6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, transition: { duration: 0.1 } }}
                          transition={quick}
                          onKeyDown={(ev) => ev.key === "Escape" && setOn(null)}
                          style={{
                            left: `clamp(0px, calc(${((left + size / 2) / 7) * 100}% - 5.5rem), calc(100% - 11rem))`,
                            top: up ? (e.from - first) * ROW - 44 : under ? (e.to - first) * ROW + 4 : (e.from - first) * ROW + 8,
                            transformOrigin: up ? "50% 100%" : "50% 0%",
                          }}
                          className="absolute z-30 flex w-44 cursor-default items-center justify-between rounded-2xl bg-bg p-1 shadow-[var(--shadow-tactile-raised)] dark:bg-surface"
                        >
                          {TONE.map((color, i) => (
                            <button
                              key={color}
                              type="button"
                              aria-label={`Colour ${i + 1}`}
                              aria-pressed={(e.tone ?? 0) === i}
                              onClick={() => edit(e.id, { tone: i as 0 | 1 | 2 })}
                              className="group/tone grid size-8 cursor-pointer place-items-center rounded-xl border-0 bg-transparent p-0 outline-none transition-colors duration-150 hover:bg-accent focus-visible:shadow-[var(--focus-ring)] aria-pressed:bg-accent"
                            >
                              <span style={{ background: color }} className="size-3.5 rounded-full transition-[scale] duration-200 group-hover/tone:scale-115 group-aria-pressed/tone:scale-125 motion-reduce:transition-none" />
                            </button>
                          ))}
                          <Btn size="icon" tone="quiet" aria-label="Rename" onClick={() => setName(e.id)} className="rounded-xl">
                            <PencilSimpleIcon className="size-4.5" />
                          </Btn>
                          <Btn size="icon" tone="quiet" aria-label="Delete" onClick={() => remove(e)} className="rounded-xl text-destructive hover:bg-destructive/12 hover:text-destructive">
                            <TrashIcon className="size-4.5" />
                          </Btn>
                        </motion.div>
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
      <UndoToast message={gone ? `${gone.plan.title || "New plan"} deleted` : null} onUndo={undo} onExpire={() => setGone(null)} className="pointer-events-none absolute inset-x-0 bottom-7 z-40 [&>*]:pointer-events-auto" />
    </div>
  );
}
