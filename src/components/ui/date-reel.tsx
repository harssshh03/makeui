"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface DateReelProps {
  value: Date;
  onValueChange: (value: Date) => void;
  /** First and last year on the wheel. */
  years?: [number, number];
  locale?: string;
  className?: string;
}

const ROW = 40;

/** Three wheels. The day wheel gets shorter in February by itself. */
export function DateReel({ value, onValueChange, years = [1940, 2030], locale = "en-GB", className }: DateReelProps) {
  const [y, m, d] = [value.getFullYear(), value.getMonth(), value.getDate()];
  const days = new Date(y, m + 1, 0).getDate();
  const names = React.useMemo(() => Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString(locale, { month: "long" })), [locale]);
  const set = (year: number, month: number, date: number) => onValueChange(new Date(year, month, Math.min(date, new Date(year, month + 1, 0).getDate())));
  return (
    <div data-slot="date-reel" className={cn("relative flex w-full max-w-72 justify-center text-lg text-fg", className)}>
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 rounded-xl bg-accent" />
      <Wheel label="Day" className="flex-[2]" options={Array.from({ length: days }, (_, i) => String(i + 1))} index={d - 1} onIndexChange={(i) => set(y, m, i + 1)} />
      <Wheel label="Month" className="flex-[4]" options={names} index={m} onIndexChange={(i) => set(y, i, d)} />
      <Wheel label="Year" className="flex-[3]" options={Array.from({ length: years[1] - years[0] + 1 }, (_, i) => String(years[0] + i))} index={y - years[0]} onIndexChange={(i) => set(years[0] + i, m, d)} />
    </div>
  );
}

function Wheel({ label, options, index, onIndexChange, className }: { label: string; options: string[]; index: number; onIndexChange: (index: number) => void; className?: string }) {
  const box = React.useRef<HTMLUListElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  // Bend the rows around a drum. Done by hand because it runs on every scroll step.
  const bend = React.useCallback(() => {
    const el = box.current;
    if (!el) return;
    const at = el.scrollTop / ROW;
    for (let i = Math.max(0, Math.floor(at) - 4); i < Math.min(el.children.length, at + 5); i++) {
      const off = i - at;
      const row = el.children[i] as HTMLElement;
      row.style.transform = `perspective(500px) rotateX(${(-off * 20).toFixed(1)}deg) scale(${(1 - Math.min(0.2, Math.abs(off) * 0.06)).toFixed(3)})`;
      row.style.opacity = String(Math.max(0.12, 1 - Math.abs(off) * 0.36));
    }
  }, []);

  React.useLayoutEffect(() => {
    const el = box.current;
    if (el && Math.round(el.scrollTop / ROW) !== index) el.scrollTop = index * ROW;
    bend();
  }, [bend, index, options.length]);

  return (
    <ul
      ref={box}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={undefined}
      onScroll={() => {
        bend();
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          const i = Math.round((box.current?.scrollTop ?? 0) / ROW);
          if (i !== index && options[i]) onIndexChange(i);
        }, 90);
      }}
      onKeyDown={(e) => {
        const by = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 }[e.key];
        if (!by) return;
        e.preventDefault();
        onIndexChange(Math.min(options.length - 1, Math.max(0, index + by)));
      }}
      className={cn("relative m-0 h-50 cursor-ns-resize snap-y snap-mandatory list-none overflow-y-auto overscroll-contain rounded-xl p-0 py-20 outline-none [scrollbar-width:none] focus-visible:[&>[aria-selected=true]]:text-brand-text", className)}
    >
      {options.map((o, i) => (
        <li
          key={o}
          role="option"
          aria-selected={i === index}
          onClick={() => box.current?.scrollTo({ top: i * ROW, behavior: "smooth" })}
          className="grid h-10 cursor-pointer snap-center place-items-center font-medium tabular-nums select-none"
        >
          {o}
        </li>
      ))}
    </ul>
  );
}
