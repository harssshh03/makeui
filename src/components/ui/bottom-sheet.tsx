"use client";

import * as React from "react";
import { animate, motion, useDragControls, useMotionValue, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface BottomSheetProps {
  /** Heights it can rest at, as a share of the box around it, small to large. */
  stops?: number[];
  /** Which stop it rests at. */
  stop: number;
  onStopChange: (stop: number) => void;
  /** Name of the sheet for screen readers. */
  label: string;
  /** Always in view, even at the lowest stop. */
  head: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** Lives inside any box with a position. Throw it and it lands on the stop you aimed for. */
export function BottomSheet({ stops = [0.24, 0.6, 0.94], stop, onStopChange, label, head, children, className }: BottomSheetProps) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const drags = useDragControls();
  const y = useMotionValue(0);
  const [height, setHeight] = React.useState(0);
  const top = stops.at(-1) ?? 1;
  const rest = React.useCallback((i: number) => (top - (stops[i] ?? top)) * height, [height, stops, top]);
  const ready = React.useRef(false);

  React.useLayoutEffect(() => {
    const parent = box.current?.offsetParent;
    if (!parent) return;
    const watch = new ResizeObserver(() => setHeight(parent.clientHeight));
    watch.observe(parent);
    return () => watch.disconnect();
  }, []);
  React.useEffect(() => {
    if (!height) return;
    if (!ready.current || reduced) y.jump(rest(stop));
    else animate(y, rest(stop), { type: "spring", duration: 0.42, bounce: 0.08 });
    ready.current = true;
  }, [height, reduced, rest, stop, y]);

  return (
    <motion.section
      ref={box}
      aria-label={label}
      data-slot="bottom-sheet"
      drag="y"
      dragListener={false}
      dragControls={drags}
      dragConstraints={{ top: 0, bottom: rest(0) }}
      dragElastic={{ top: 0.04, bottom: 0.2 }}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        const aim = y.get() + info.velocity.y * 0.18;
        const next = stops.reduce((best, _s, i) => (Math.abs(rest(i) - aim) < Math.abs(rest(best) - aim) ? i : best), 0);
        if (next === stop) animate(y, rest(stop), { type: "spring", duration: 0.42, bounce: 0.08 });
        else onStopChange(next);
      }}
      style={{ y, height: height * top, visibility: height ? "visible" : "hidden" }}
      className={cn("absolute inset-x-0 bottom-0 flex flex-col rounded-t-[28px] bg-bg text-left text-sm text-fg shadow-[0_-8px_40px_-12px_rgb(0_0_0/0.25)]", className)}
    >
      <div onPointerDown={(e) => !(e.target as HTMLElement).closest("a, input, [data-still]") && drags.start(e)} className="cursor-grab touch-none px-5 pt-2 pb-3 active:cursor-grabbing">
        <button
          type="button"
          aria-label={stop === stops.length - 1 ? "Make it smaller" : "Make it bigger"}
          onClick={() => onStopChange(stop === stops.length - 1 ? 0 : stop + 1)}
          className="mx-auto mb-1.5 grid h-4 w-16 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          <span className="h-1 w-9 rounded-full bg-line-strong" />
        </button>
        {head}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 [scrollbar-width:none]" style={{ marginBottom: rest(stop) }}>
        {children}
      </div>
    </motion.section>
  );
}
