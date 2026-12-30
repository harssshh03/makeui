"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface StretchRefreshProps {
  /** Fetches the new things. The drop spins until it is done. */
  onRefresh: () => Promise<unknown>;
  /** How far to pull, in pixels. */
  pull?: number;
  children: React.ReactNode;
  className?: string;
}

/** The drop hangs on by a thread. Pull far enough and the thread gives. */
export function StretchRefresh({ onRefresh, pull = 76, children, className }: StretchRefreshProps) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const from = React.useRef<number | null>(null);
  const [state, setState] = React.useState<"rest" | "pulling" | "busy">("rest");
  // A drop shape: a wide top that thins out toward a small round end.
  const drop = useTransform(y, (v) => {
    const h = Math.max(0, Math.min(1.25, v / pull)) * 44;
    const top = 11 - h * 0.1;
    const low = 8.5 - h * 0.08;
    const waist = Math.max(1.2, 9 - h * 0.17);
    return `M${-top} 0A${top} ${top} 0 0 1 ${top} 0C${top} ${h * 0.45} ${waist} ${h * 0.45} ${low} ${h}A${low} ${low} 0 0 1 ${-low} ${h}C${-waist} ${h * 0.45} ${-top} ${h * 0.45} ${-top} 0Z`;
  });
  const turn = useTransform(y, (v) => (v / pull) * 260);
  const seen = useTransform(y, [8, 30], [0, 1]);
  const home = (to: number) => animate(y, to, reduced ? still : { type: "spring", duration: 0.45, bounce: 0.2 });

  const run = async () => {
    if (state === "busy") return;
    from.current = null;
    setState("busy");
    home(52);
    await onRefresh();
    setState("rest");
    home(0);
  };
  const move = (to: number) => {
    if (from.current === null || state === "busy") return;
    const by = to - from.current;
    if (by <= 0) return y.set(0);
    setState("pulling");
    const eased = 130 * (1 - Math.exp(-by / 170));
    y.set(eased);
    if (eased >= pull) void run();
  };
  const drop2 = () => {
    if (from.current === null) return;
    from.current = null;
    setState("rest");
    home(0);
  };

  return (
    <div data-slot="stretch-refresh" className={cn("relative overflow-hidden", className)}>
      <motion.div aria-hidden="true" style={{ opacity: state === "busy" ? 1 : seen }} className="absolute inset-x-0 top-4.5 flex justify-center text-brand">
        <svg viewBox="-20 -14 40 76" width="40" height="76" className="overflow-visible">
          {state === "busy" ? (
            <g>
              <circle r="11" fill="currentColor" />
              <path d="M0 -5.500A5.500 5.500 0 1 1 -5.500 0" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-spin [animation-duration:700ms]" />
            </g>
          ) : (
            <>
              <motion.path d={drop} fill="currentColor" />
              <motion.g style={{ rotate: turn }}>
                <path d="M0 -4.500A4.500 4.500 0 1 1 -4.500 0" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              </motion.g>
            </>
          )}
        </svg>
      </motion.div>
      <motion.div
        ref={box}
        style={{ y }}
        tabIndex={0}
        role="region"
        aria-label="Pull down to refresh"
        onPointerDown={(e) => {
          if ((box.current?.scrollTop ?? 1) <= 0) from.current = e.clientY;
        }}
        onPointerMove={(e) => {
          if (from.current === null) return;
          if (e.clientY - from.current > 6) e.currentTarget.setPointerCapture(e.pointerId);
          move(e.clientY);
        }}
        onPointerUp={drop2}
        onPointerCancel={drop2}
        className={cn("relative size-full cursor-grab touch-pan-up overflow-y-auto overscroll-contain rounded-[inherit] bg-bg outline-none select-none [scrollbar-width:none] active:cursor-grabbing", state !== "rest" && "overflow-hidden")}
      >
        {children}
      </motion.div>
      <button type="button" onClick={() => void run()} className="sr-only top-2 right-2 rounded-lg tactile bg-key text-key-fg px-3 py-1.5 text-xs focus-visible:not-sr-only focus-visible:absolute">
        Refresh
      </button>
      <span role="status" className="sr-only">
        {state === "busy" ? "Refreshing" : ""}
      </span>
    </div>
  );
}
