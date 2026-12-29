"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  text?: React.ReactNode;
  /** Important ones get a bigger mark and bigger words. */
  big?: boolean;
  icon?: React.ReactNode;
  /** Anything extra, such as a picture. */
  extra?: React.ReactNode;
}

export interface TimelineProps {
  entries: TimelineEntry[];
  className?: string;
}

/** The line is drawn between the marks, never through them. */
export function Timeline({ entries, className }: TimelineProps) {
  const reduced = useReducedMotion();
  return (
    <ol data-slot="timeline" className={cn("m-0 w-full list-none p-0 text-sm text-fg", className)}>
      {entries.map((e, i) => (
        <motion.li
          key={e.id}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.35, delay: Math.min(i, 5) * 0.06, ease: [0.2, 0, 0, 1] }}
          className="grid grid-cols-[2.25rem_1fr] gap-x-3"
        >
          <span className="flex flex-col items-center">
            {e.big ? (
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/14 text-brand-text">{e.icon}</span>
            ) : (
              <span className="my-1.5 size-2.5 shrink-0 rounded-full bg-line-strong" />
            )}
            {i < entries.length - 1 ? <span className="my-1.5 w-0.5 flex-1 rounded-full bg-line" /> : null}
          </span>
          <div className={cn("pb-7", e.big && "pt-0.5")}>
            <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-3">
              <span className={cn(e.big ? "text-base font-semibold tracking-[-0.01em]" : "font-medium text-body")}>{e.title}</span>
              <time className="text-xs text-muted-foreground tabular-nums">{e.date}</time>
            </p>
            {e.text ? <p className="mt-1 mb-0 leading-relaxed text-pretty text-muted-foreground">{e.text}</p> : null}
            {e.extra ? <div className="mt-3">{e.extra}</div> : null}
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
