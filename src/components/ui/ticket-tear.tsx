"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { CaretDoubleRightIcon } from "@phosphor-icons/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TicketTearProps {
  title: string;
  place: string;
  /** Such as “Fri 18 Sep, 19:30”. */
  when: string;
  seat: string;
  used: boolean;
  onUsedChange: (used: boolean) => void;
  className?: string;
}

const STUB = 92;
/** Drag this far and the paper gives way. */
const ENOUGH = 74;

/** Pull the end piece. The paper stretches at first, then it lets go. */
export function TicketTear({ title, place, when, seat, used, onUsedChange, className }: TicketTearProps) {
  const reduced = useReducedMotion();
  const pull = useMotionValue(0);
  const spread = useTransform(pull, [0, ENOUGH], [0, 5]);
  const turn = useTransform(pull, [0, ENOUGH], [0, 11]);
  const start = React.useRef<number | null>(null);
  const tear = () => {
    start.current = null;
    onUsedChange(true);
  };
  const letGo = () => {
    if (start.current === null) return;
    start.current = null;
    void animate(pull, 0, { type: "spring", duration: 0.45, bounce: 0.4 });
  };
  const holes = "radial-gradient(circle at 0 0, #0000 9px, #000 9.5px)";
  return (
    <div data-slot="ticket-tear" className={cn("relative flex h-40 w-full max-w-sm text-white select-none", className)}>
      <motion.div
        animate={{ opacity: used ? 0.55 : 1 }}
        className="relative flex min-w-0 flex-1 flex-col justify-between rounded-l-3xl bg-brand p-5 [mask-composite:intersect]"
        style={{ maskImage: `${holes.replace("0 0", "100% 0")}, ${holes.replace("0 0", "100% 100%")}`, maskSize: "100% 100%" }}
      >
        <span>
          <span className="block truncate text-xl leading-tight font-semibold tracking-[-0.03em]">{title}</span>
          <span className="block truncate text-sm text-white/85">{place}</span>
        </span>
        <span className="flex items-end justify-between gap-3 text-sm">
          <span className="tabular-nums">{when}</span>
          <span role="status" className="text-white/85">
            <Swap id={used ? "yes" : "no"}>{used ? "Have fun" : ""}</Swap>
          </span>
        </span>
        <span aria-hidden="true" className="absolute inset-y-4 right-0 w-0 border-r-2 border-dotted border-white/50" />
      </motion.div>
      <div className="relative" style={{ width: STUB }}>
        <AnimatePresence>
          {used ? null : (
            <motion.button
              key="stub"
              type="button"
              aria-label={`Tear off seat ${seat} and use the ticket`}
              style={{ x: spread, rotate: turn, maskImage: `${holes}, ${holes.replace("0 0", "0 100%")}`, transformOrigin: "0% 0%" }}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { x: 60, y: 190, rotate: 58, opacity: 0, transition: { duration: 0.62, ease: [0.35, 0, 0.8, 0.6] } }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = e.clientX - e.clientY * 0;
                pull.stop();
              }}
              onPointerMove={(e) => {
                if (start.current === null) return;
                // Paper resists: the first half of the way moves it less than the second.
                const far = Math.max(0, e.clientX - start.current);
                pull.set(far * Math.min(1, 0.35 + far / 110));
                if (pull.get() > ENOUGH) tear();
              }}
              onPointerUp={letGo}
              onPointerCancel={letGo}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  tear();
                }
              }}
              className="absolute inset-0 cursor-grab touch-pan-y rounded-r-3xl border-0 bg-brand p-0 text-white outline-none [mask-composite:intersect] focus-visible:brightness-112 active:cursor-grabbing"
            >
              <span className="flex h-full flex-col items-center justify-center gap-1">
                <span className="text-xs text-white/85">Seat</span>
                <span className="text-2xl font-semibold tracking-[-0.03em] tabular-nums">{seat}</span>
                <CaretDoubleRightIcon weight="bold" aria-hidden="true" className="mt-1 size-3.5 text-white/80" />
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
