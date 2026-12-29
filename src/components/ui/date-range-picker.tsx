"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DateRange {
  from: Date;
  /** Missing while the second day is still being picked. */
  to?: Date;
}

export interface DateRangePreset {
  label: string;
  from: Date;
  to: Date;
}

export interface DateRangePickerProps {
  value: DateRange;
  onValueChange: (value: DateRange) => void;
  /** Ranges to offer next to the calendar. */
  presets?: DateRangePreset[];
  /** Last day that can be picked. */
  max?: Date;
  locale?: string;
  className?: string;
}

const DAY = 86400000;
const same = (a?: Date, b?: Date) => a?.getTime() === b?.getTime();

/** Pick two days in any order. The band follows the pointer until the second one. */
export function DateRangePicker({ value, onValueChange, presets = [], max, locale = "en-GB", className }: DateRangePickerProps) {
  const id = React.useId();
  const spring = useSettle();
  const [month, setMonth] = React.useState(() => new Date((value.to ?? value.from).getFullYear(), (value.to ?? value.from).getMonth(), 1));
  const [over, setOver] = React.useState<Date | null>(null);
  const other = value.to ?? over ?? value.from;
  const from = other < value.from ? other : value.from;
  const to = other < value.from ? value.from : other;
  const start = new Date(month.getFullYear(), month.getMonth(), 1 - ((month.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)).filter((_, i, all) => i < 35 || all[35]!.getMonth() === month.getMonth());
  const nights = Math.round((to.getTime() - from.getTime()) / DAY) + 1;
  const short = (d: Date) => d.toLocaleDateString(locale, { day: "numeric", month: "short" });
  const step = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  const pick = (day: Date) => {
    if (value.to) onValueChange({ from: day });
    else onValueChange(day < value.from ? { from: day, to: value.from } : { from: value.from, to: day });
    setOver(null);
  };

  return (
    <div data-slot="date-range-picker" className={cn("@container w-full text-sm text-fg", className)}>
      <div className="flex flex-col gap-4 @md:flex-row">
        {presets.length ? (
          <div role="group" aria-label="Usual ranges" className="-mx-1 flex shrink-0 gap-0.5 overflow-x-auto px-1 [scrollbar-width:none] @md:w-32 @md:flex-col">
            {presets.map((p) => {
              const on = same(p.from, value.from) && same(p.to, value.to);
              return (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    onValueChange({ from: p.from, to: p.to });
                    setMonth(new Date(p.to.getFullYear(), p.to.getMonth(), 1));
                  }}
                  className={cn(
                    "relative isolate h-9 cursor-pointer rounded-[10px] border-0 bg-transparent px-3 text-left whitespace-nowrap outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                    on ? "font-medium text-fg" : "text-muted-foreground hover:text-fg",
                  )}
                >
                  {on ? <motion.span layoutId={`${id}-preset`} transition={spring} className="absolute inset-0 -z-10 rounded-[10px] bg-accent" /> : null}
                  {p.label}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center">
            <h3 aria-live="polite" className="m-0 flex-1 pl-2.5 text-left text-[15px] font-semibold">
              {month.toLocaleDateString(locale, { month: "long", year: "numeric" })}
            </h3>
            <Btn size="icon" tone="quiet" aria-label="Month before" onClick={() => step(-1)}>
              <CaretLeftIcon weight="bold" className="size-4" />
            </Btn>
            <Btn size="icon" tone="quiet" aria-label="Month after" onClick={() => step(1)}>
              <CaretRightIcon weight="bold" className="size-4" />
            </Btn>
          </div>
          <div className="grid grid-cols-7 gap-y-1" onPointerLeave={() => setOver(null)}>
            {days.map((day) => {
              const inside = day >= from && day <= to;
              const edge = same(day, from) || same(day, to);
              const shut = max !== undefined && day > max;
              const col = (day.getDay() + 6) % 7;
              return (
                <button
                  key={day.getTime()}
                  type="button"
                  disabled={shut}
                  aria-pressed={inside}
                  aria-label={day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}
                  onClick={() => pick(day)}
                  onPointerEnter={() => !value.to && setOver(day)}
                  onFocus={() => !value.to && setOver(day)}
                  className={cn(
                    "relative isolate grid h-9 cursor-pointer place-items-center border-0 bg-transparent p-0 text-[13px] text-fg tabular-nums outline-none focus-visible:z-10 focus-visible:rounded-full focus-visible:shadow-[var(--focus-ring)] disabled:cursor-default disabled:text-line-strong",
                    day.getMonth() !== month.getMonth() && !edge && "text-muted-foreground/60",
                    edge && "font-semibold text-white",
                  )}
                >
                  {inside && !same(from, to) ? (
                    <span
                      className={cn(
                        "absolute inset-y-0 -z-20 bg-brand/14",
                        same(day, from) ? "right-0 left-1/2" : same(day, to) ? "right-1/2 left-0" : "inset-x-0",
                        !edge && col === 0 && "rounded-l-full",
                        !edge && col === 6 && "rounded-r-full",
                      )}
                    />
                  ) : null}
                  <span className={cn("absolute left-1/2 -z-10 size-9 -translate-x-1/2 rounded-full transition-colors", edge ? "bg-brand" : !shut && "hover:bg-accent")} />
                  <span className="pointer-events-none">{day.getDate()}</span>
                </button>
              );
            })}
          </div>
          <p role="status" className="m-0 mt-3 flex justify-between pl-2.5 text-[13px] text-muted-foreground tabular-nums">
            <span>
              {short(from)} to {value.to ? short(to) : "…"}
            </span>
            <span>
              {nights} {nights === 1 ? "day" : "days"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
