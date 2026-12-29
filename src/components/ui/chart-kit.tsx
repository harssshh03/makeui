"use client";

/*
 * Shared parts for the charts: a width that follows the page, smooth lines,
 * round numbers for the axis, one tooltip, one legend, and a table for screen readers.
 */

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

export type Point = readonly [x: number, y: number];

/** Three colours that stay apart for colour-blind readers. A fourth thing is always grey. */
export const HUES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "color-mix(in srgb, var(--fg) 34%, transparent)"] as const;
export const hue = (i: number) => HUES[Math.min(i, HUES.length - 1)] ?? HUES[0];

/** Width of the box in pixels, so text and lines keep their size on every screen. */
export function useWidth<T extends HTMLElement = HTMLDivElement>(start = 380) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(start);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(([entry]) => entry && setWidth(Math.max(80, Math.round(entry.contentRect.width))));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A smooth line through every point that never rises above the highest one. */
export function curve(points: readonly Point[], move = true) {
  const n = points.length;
  const first = points[0];
  if (!first) return "";
  let d = `${move ? "M" : "L"}${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  if (n < 2) return d;
  const w = (i: number) => points[i + 1]![0] - points[i]![0] || 1;
  const slope = (i: number) => (points[i + 1]![1] - points[i]![1]) / w(i);
  const lean = points.map((_, i) => {
    if (i === 0) return slope(0);
    if (i === n - 1) return slope(n - 2);
    const [a, b] = [slope(i - 1), slope(i)];
    if (a * b <= 0) return 0;
    const [p, q] = [w(i - 1), w(i)];
    return (3 * (p + q)) / ((2 * q + p) / a + (q + 2 * p) / b);
  });
  for (let i = 0; i < n - 1; i++) {
    const [a, b] = [points[i]!, points[i + 1]!];
    const third = w(i) / 3;
    d += `C${(a[0] + third).toFixed(1)} ${(a[1] + lean[i]! * third).toFixed(1)} ${(b[0] - third).toFixed(1)} ${(b[1] - lean[i + 1]! * third).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return d;
}

/** Round numbers from zero to just above the highest value. */
export function ticks(max: number, count = 4) {
  const raw = Math.max(max, 1e-9) / count;
  const size = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * size >= raw) ?? 10) * size;
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}

/** Small box above a point. Give x from 0 to 1, and it stays inside the chart by itself. */
export function Tip({ open, x, y, children, className }: { open: boolean; x: number; y: number; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          style={{ left: `${x * 100}%`, top: y, transform: `translate(${-x * 100}%, calc(-100% - 10px))` }}
          className={cn(
            "pointer-events-none absolute z-10 rounded-xl bg-bg px-3 py-2 text-left text-xs leading-snug whitespace-nowrap text-body tabular-nums shadow-[var(--shadow-tactile-raised)] transition-[left,top,transform] duration-100 ease-out dark:bg-[#2f2f35]",
            className,
          )}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** What each colour stands for. The words stay in the text colour. */
export function Legend({ items, className }: { items: readonly { label: string; color: string }[]; className?: string }) {
  return (
    <ul aria-hidden="true" className={cn("m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-[13px] text-body", className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px]" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** The same numbers as a table, for people who cannot see the chart. */
export function Numbers({ caption, head, rows }: { caption: string; head: readonly string[]; rows: readonly (readonly (string | number)[])[] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
