"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretLeftIcon, CaretRightIcon, EyeIcon, EyeSlashIcon, XIcon } from "@phosphor-icons/react";

import { Btn, field } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface MonthEvent {
  id: string;
  /** Such as “2026-09-14”. */
  day: string;
  title: string;
  time?: string;
  /** 0, 1 or 2, one for each calendar. */
  tone?: 0 | 1 | 2;
}

export interface MonthCalendarProps {
  events: MonthEvent[];
  onChange: (events: MonthEvent[]) => void;
  /** Names of the calendars. */
  calendars: string[];
  /** Such as “2026-09-14”. */
  today: string;
  className?: string;
}

const TONES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];
const DOTS = ["bg-chart-1", "bg-chart-2", "bg-chart-3"];
const key = (d: Date) => d.toISOString().slice(0, 10);

/** Press a day and type. Arrows walk through the days, and past the end of the month. */
export function MonthCalendar({ events, onChange, calendars, today, className }: MonthCalendarProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const grid = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(today);
  const [month, setMonth] = React.useState(today.slice(0, 7));
  const [way, setWay] = React.useState(1);
  const [tone, setTone] = React.useState<0 | 1 | 2>(0);
  const [off, setOff] = React.useState<number[]>([]);
  const first = new Date(`${month}-01T00:00:00Z`);
  const lead = (first.getUTCDay() + 6) % 7;
  const size = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((lead + size) / 7) * 7 }, (_, i) => key(new Date(first.getTime() + (i - lead) * 86_400_000)));
  const of = (day: string) => events.filter((e) => e.day === day && !off.includes(e.tone ?? 0)).sort((a, b) => (a.time ?? "").padStart(5, "0").localeCompare((b.time ?? "").padStart(5, "0")));
  const say = (day: string, o: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
  const go = (day: string, focus = false) => {
    setOn(day);
    if (day.slice(0, 7) !== month) {
      setWay(day > `${month}-15` ? 1 : -1);
      setMonth(day.slice(0, 7));
    }
    if (focus) requestAnimationFrame(() => requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus()));
  };
  const turn = (by: number) => go(key(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + by, 1))));
  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("title") ?? "").trim();
    if (!text) return;
    // “9:30 Swim” puts the time where it belongs.
    const hit = /^(\d{1,2}:\d{2})\s+(.+)$/.exec(text);
    onChange([...events, { id: `${on}-${events.length}`, day: on, title: hit?.[2] ?? text, time: hit?.[1], tone }]);
    e.currentTarget.reset();
  };
  return (
    <div data-slot="month-calendar" className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}>
      <div className="flex h-full flex-col @3xl:flex-row">
        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-1.5 px-6 pt-5 pb-3">
            <h1 className="m-0 mr-auto text-xl font-semibold tracking-[-0.025em]">
              {say(`${month}-01`, { month: "long" })} <span className="font-normal text-muted-foreground">{month.slice(0, 4)}</span>
            </h1>
            <Btn onClick={() => go(today)}>Today</Btn>
            <Btn size="icon" aria-label="Month before" onClick={() => turn(-1)} className="size-9 rounded-xl">
              <CaretLeftIcon weight="bold" className="size-3.5" />
            </Btn>
            <Btn size="icon" aria-label="Month after" onClick={() => turn(1)} className="size-9 rounded-xl">
              <CaretRightIcon weight="bold" className="size-3.5" />
            </Btn>
          </header>
          <div className="mx-3 mb-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl bg-bg p-2 shadow-[var(--shadow-tactile-surface)]">
            <div className="grid grid-cols-7 pt-1 pb-1.5 text-center text-xs text-muted-foreground">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false} custom={way}>
                <motion.div
                  ref={grid}
                  key={month}
                  custom={way}
                  variants={{ in: (d: number) => ({ x: reduced ? 0 : `${d * 24}%`, opacity: 0 }), out: (d: number) => ({ x: reduced ? 0 : `${d * -24}%`, opacity: 0 }) }}
                  initial="in"
                  animate={{ x: 0, opacity: 1 }}
                  exit="out"
                  transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                  className="grid h-full w-full auto-rows-fr grid-cols-7 gap-0.5"
                >
                  {cells.map((day) => {
                    const mine = of(day);
                    const here = day.startsWith(month);
                    return (
                      <button
                        key={day}
                        type="button"
                        data-day={day}
                        tabIndex={day === on ? 0 : -1}
                        aria-pressed={day === on}
                        aria-current={day === today ? "date" : undefined}
                        aria-label={`${say(day, { weekday: "long", day: "numeric", month: "long" })}, ${mine.length || "no"} ${mine.length === 1 ? "plan" : "plans"}`}
                        onClick={() => go(day)}
                        onKeyDown={(e) => {
                          const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
                          if (!by) return;
                          e.preventDefault();
                          go(key(new Date(new Date(`${day}T00:00:00Z`).getTime() + by * 86_400_000)), true);
                        }}
                        className={cn("relative flex min-h-0 min-w-0 cursor-pointer flex-col items-stretch gap-0.5 overflow-hidden rounded-2xl border-0 bg-transparent p-1 text-left text-fg outline-none transition-colors focus-visible:bg-brand/14", day === on ? "bg-brand/12" : "hover:bg-accent", !here && "opacity-35")}
                      >
                        <span className={cn("grid size-6 shrink-0 place-items-center self-center rounded-full text-xs tabular-nums @3xl:self-start", day === today ? "bg-destructive font-semibold text-bg" : "text-body")}>{Number(day.slice(8))}</span>
                        {mine.slice(0, 2).map((e, i) => (
                          <span key={e.id} style={{ "--c": TONES[e.tone ?? 0] } as React.CSSProperties} className={cn("hidden shrink-0 truncate rounded-full border border-solid border-[color-mix(in_oklab,var(--c)_52%,var(--bg))] bg-[color-mix(in_oklab,var(--c)_24%,var(--bg))] px-2 text-xs leading-[1.15rem] shadow-[inset_0_1px_0_rgb(255_255_255/.6)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/.1)]", i ? "@3xl:block" : "@lg:block")}>
                            {e.title}
                          </span>
                        ))}
                        {mine.length > 2 ? <span className="hidden px-1.5 text-xs text-muted-foreground @3xl:block">{mine.length - 2} more</span> : null}
                        {/* The rows are low while the day stands under the month. */}
                        {mine.length > 1 ? <span className="absolute top-2 right-2.5 hidden text-xs text-muted-foreground tabular-nums @lg:block @3xl:hidden">+{mine.length - 1}</span> : null}
                        <span className="flex justify-center gap-0.5 @lg:hidden">
                          {mine.slice(0, 3).map((e) => (
                            <span key={e.id} className={cn("size-1.5 rounded-full", DOTS[e.tone ?? 0])} />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>
        <aside aria-label="That day" className="flex shrink-0 flex-col px-6 pb-5 @3xl:w-64 @3xl:pt-6 @3xl:pr-6 @3xl:pl-3">
          <h2 className="m-0 text-base font-semibold tracking-[-0.015em]">{say(on, { weekday: "long", day: "numeric", month: "long" })}</h2>
          <ul className="m-0 mt-2 max-h-28 list-none overflow-y-auto p-0 @3xl:max-h-none">
            <AnimatePresence initial={false} mode="popLayout">
              {of(on).map((e) => (
                <motion.li key={e.id} layout="position" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }} className="group flex min-h-10 items-center gap-2.5">
                  <span className={cn("size-2.5 shrink-0 rounded-[4px]", DOTS[e.tone ?? 0])} />
                  <span className="min-w-0 flex-1 truncate">{e.title}</span>
                  <span className="text-[13px] text-muted-foreground tabular-nums">{e.time}</span>
                  <Btn size="icon" tone="quiet" aria-label={`Remove ${e.title}`} onClick={() => onChange(events.filter((x) => x.id !== e.id))} className="-mr-2 size-7">
                    <XIcon weight="bold" className="size-3" />
                  </Btn>
                </motion.li>
              ))}
            </AnimatePresence>
            {of(on).length ? null : <li className="py-2 text-muted-foreground">Nothing planned.</li>}
          </ul>
          <form key={on} onSubmit={add} className="mt-2">
            <input name="title" autoComplete="off" aria-label="New plan" aria-describedby={`${id}-hint`} placeholder="9:30 Swim" className={field} />
            <span id={`${id}-hint`} className="sr-only">
              Start with a time if it has one
            </span>
          </form>
          <div className="mt-5 flex flex-wrap gap-1 @3xl:mt-auto @3xl:flex-col">
            {calendars.map((c, i) => {
              const hidden = off.includes(i);
              return (
                <div key={c} className="flex items-center gap-1">
                  <button type="button" role="radio" aria-checked={tone === i} onClick={() => setTone(i as 0 | 1 | 2)} className={cn("flex h-9 flex-1 cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 text-left text-fg outline-none transition-colors focus-visible:bg-brand/12", tone === i ? "bg-accent" : "hover:bg-accent/60", hidden && "opacity-50")}>
                    <span className={cn("size-2.5 rounded-[4px]", DOTS[i])} />
                    {c}
                  </button>
                  <Btn size="icon" tone="quiet" aria-label={hidden ? `Show ${c}` : `Hide ${c}`} aria-pressed={hidden} onClick={() => setOff(hidden ? off.filter((x) => x !== i) : [...off, i])}>
                    {hidden ? <EyeSlashIcon className="size-4" /> : <EyeIcon className="size-4" />}
                  </Btn>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
