"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SwipeAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Any CSS colour. */
  color: string;
}

export interface SwipeActionsProps {
  /** Shown when the row is pulled to the left. The last one also runs on a long pull. */
  actions: SwipeAction[];
  /** Called with the id of the action. */
  onAction: (id: string) => void;
  /** The row. */
  children: React.ReactNode;
  className?: string;
}

const EACH = 76;

/** Pull a row aside to act on it. Pull all the way and the last action runs. Tab reaches the buttons too. */
export function SwipeActions({ actions, onAction, children, className }: SwipeActionsProps) {
  const spring = useSettle();
  const root = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const width = useTransform(x, (v) => Math.max(0, -v));
  const open = EACH * actions.length;
  const [long, setLong] = React.useState(false);
  const last = actions.at(-1)!;

  useMotionValueEvent(x, "change", (v) => setLong(-v > (root.current?.clientWidth ?? 400) * 0.62));
  const go = (to: number) => void animate(x, to, spring);
  const run = (id: string) => {
    go(0);
    onAction(id);
  };

  return (
    <div ref={root} data-slot="swipe-actions" className={cn("relative overflow-hidden", className)}>
      <motion.div style={{ width }} className="absolute inset-y-0 right-0 flex overflow-hidden">
        {actions.map((a) => {
          const main = a === last;
          return (
            <motion.button
              key={a.id}
              type="button"
              onFocus={() => go(-open)}
              onBlur={(e) => !root.current?.contains(e.relatedTarget) && go(0)}
              onClick={() => run(a.id)}
              animate={{ flexGrow: long ? (main ? 1 : 0) : 1, opacity: long && !main ? 0 : 1 }}
              transition={spring}
              style={{ backgroundColor: a.color, flexBasis: 0 }}
              className="flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden border-0 p-0 text-xs font-medium whitespace-nowrap text-white outline-none [&_svg]:size-5"
            >
              {a.icon}
              {a.label}
            </motion.button>
          );
        })}
      </motion.div>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -open, right: 0 }}
        dragElastic={{ left: 0.75, right: 0.04 }}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={(_, info) => {
          if (long) return run(last.id);
          go(x.get() + info.velocity.x * 0.15 < -open / 2 ? -open : 0);
        }}
        onClickCapture={(e) => {
          if (x.get() > -2) return;
          e.preventDefault();
          e.stopPropagation();
          go(0);
        }}
        className="relative cursor-grab touch-pan-y bg-bg active:cursor-grabbing"
      >
        {children}
      </motion.div>
    </div>
  );
}
