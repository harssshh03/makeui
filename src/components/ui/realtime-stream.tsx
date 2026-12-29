"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpIcon } from "@phosphor-icons/react";

import { Btn, PanelHead, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface StreamItem {
  id: string | number;
  icon?: React.ReactNode;
  text: React.ReactNode;
  time: string;
}

export interface RealtimeStreamProps {
  /** Newest first. */
  items: StreamItem[];
  title: string;
  /** Rows to show. */
  rows?: number;
  className?: string;
}

/** Nothing moves while you point at it. New things wait behind a small button. */
export function RealtimeStream({ items, title, rows = 5, className }: RealtimeStreamProps) {
  const spring = useSettle();
  const [held, setHeld] = React.useState<StreamItem[] | null>(null);
  const shown = (held ?? items).slice(0, rows);
  const waiting = held ? Math.max(0, items.findIndex((i) => i.id === held[0]?.id)) : 0;
  return (
    <section data-slot="realtime-stream" className={cn("w-full max-w-100 rounded-3xl bg-bg p-5 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <PanelHead
        title={title}
        note={
          <span className="flex items-center gap-1.5">
            <span className={cn("size-2 rounded-full transition-colors", held ? "bg-line-strong" : "bg-success")} />
            {held ? "Waiting for you" : "Live"}
          </span>
        }
      >
        <AnimatePresence>
          {waiting ? (
            <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring}>
              <Btn size="sm" onClick={() => setHeld(items)} className="bg-brand/14 text-brand-text tabular-nums hover:bg-brand/20">
                <ArrowUpIcon weight="bold" className="size-3" />
                {waiting} new
              </Btn>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </PanelHead>
      <ul
        tabIndex={0}
        aria-label={title}
        onPointerEnter={() => setHeld(items)}
        onPointerLeave={() => setHeld(null)}
        onFocus={() => setHeld(items)}
        onBlur={() => setHeld(null)}
        className="m-0 mt-3 list-none overflow-hidden p-0 outline-none [mask-image:linear-gradient(black_78%,transparent)]"
        style={{ height: rows * 48 }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((item) => (
            <motion.li key={item.id} layout="position" initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring} className="flex h-12 items-center gap-3">
              {item.icon ? <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-accent text-body">{item.icon}</span> : null}
              <span className="min-w-0 flex-1 truncate">{item.text}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{item.time}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
