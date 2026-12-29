"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { Btn, settle, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CalendarProps {
  /** The day that is picked. */
  value: Date | null;
  onValueChange: (value: Date) => void;
  /** Today, drawn in colour. */
  today?: Date;
  /** Days with something on them get a dot. Written as YYYY-MM-DD. */
  marks?: string[];
  /** Days before this one cannot be picked. */
  min?: Date;
  /** Language for the month and the days. */
  locale?: string;
  className?: string;
}

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const add = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const months = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};

/** Arrows move a day or a week, Page Up and Page Down a month, Home and End to the ends of the week. */
export function Calendar({ value, onValueChange, today, marks = [], min, locale = "en-GB", className }: CalendarProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(value ?? today ?? new Date(2026, 0, 1));
  const [way, setWay] = React.useState(1);
  const grid = React.useRef<HTMLDivElement>(null);
  const month = new Date(at.getFullYear(), at.getMonth(), 1);
  const start = add(month, -((month.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => add(start, i));
  const names = days.slice(0, 7).map((d) => d.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2));

  const go = (to: Date, focus = false) => {
    setWay(to < at ? -1 : 1);
    setAt(to);
    if (focus) requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${key(to)}"]`)?.focus());
  };

  return (
    <div data-slot="calendar" className={cn("w-full max-w-72 text-sm text-fg select-none", className)}>
      <div className="mb-3 flex items-center gap-1">
        <h3 aria-live="polite" className="m-0 flex-1 pl-2 text-left text-[15px] font-semibold">
          <Swap id={key(month)}>{month.toLocaleDateString(locale, { month: "long", year: "numeric" })}</Swap>
        </h3>
        <Btn size="icon" tone="quiet" aria-label="Month before" onClick={() => go(months(at, -1))}>
          <CaretLeftIcon weight="bold" className="size-4" />
        </Btn>
        <Btn size="icon" tone="quiet" aria-label="Month after" onClick={() => go(months(at, 1))}>
          <CaretRightIcon weight="bold" className="size-4" />
        </Btn>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-xs text-muted-foreground">
        {names.map((n) => (
          <span key={n} className="py-1.5">
            {n}
          </span>
        ))}
      </div>
      <div ref={grid} className="relative h-60 overflow-hidden">
        <AnimatePresence initial={false} custom={way}>
          <motion.div
            key={key(month)}
            role="grid"
            aria-label={month.toLocaleDateString(locale, { month: "long", year: "numeric" })}
            custom={way}
            variants={{ in: (w: number) => ({ opacity: 0, x: reduced ? 0 : w * 24 }), rest: { opacity: 1, x: 0 }, out: (w: number) => ({ opacity: 0, x: reduced ? 0 : w * -24 }) }}
            initial="in"
            animate="rest"
            exit="out"
            transition={settle}
            onKeyDown={(e) => {
              const week = (at.getDay() + 6) % 7;
              const to = {
                ArrowLeft: () => add(at, -1),
                ArrowRight: () => add(at, 1),
                ArrowUp: () => add(at, -7),
                ArrowDown: () => add(at, 7),
                PageUp: () => months(at, -1),
                PageDown: () => months(at, 1),
                Home: () => add(at, -week),
                End: () => add(at, 6 - week),
              }[e.key];
              if (!to) return;
              e.preventDefault();
              go(to(), true);
            }}
            className="absolute inset-0"
          >
            {Array.from({ length: 6 }, (_, w) => (
              <div key={w} role="row" className="grid grid-cols-7">
                {days.slice(w * 7, w * 7 + 7).map((day) => {
                  const id = key(day);
                  const on = value !== null && id === key(value);
                  const now = today !== undefined && id === key(today);
                  const out = day.getMonth() !== month.getMonth();
                  const shut = min !== undefined && day < min;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="gridcell"
                      data-day={id}
                      aria-selected={on}
                      aria-current={now ? "date" : undefined}
                      aria-label={day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" }) + (marks.includes(id) ? ", something planned" : "")}
                      aria-disabled={shut || undefined}
                      tabIndex={id === key(at) ? 0 : -1}
                      onClick={() => {
                        if (shut) return;
                        go(day);
                        onValueChange(day);
                      }}
                      className={cn(
                        "relative mx-auto grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-sm tabular-nums outline-none transition-colors duration-150 hover:bg-accent focus-visible:shadow-[var(--focus-ring)]",
                        "my-0.5 text-fg",
                        out && "text-muted-foreground/60",
                        shut && "cursor-default text-line-strong hover:bg-transparent",
                        now && !on && "font-semibold text-brand-text",
                        on && "bg-fg font-semibold text-bg hover:bg-fg",
                      )}
                    >
                      {day.getDate()}
                      {marks.includes(id) ? <span className={cn("absolute bottom-1 size-1 rounded-full", on ? "bg-bg" : "bg-brand")} /> : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
