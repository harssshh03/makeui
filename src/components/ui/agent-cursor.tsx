"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CursorStep {
  /** The data-agent value of the element to go to. */
  target: string;
  /** What the label says on the way. */
  say: string;
  /** Milliseconds to stay after arriving. */
  stay?: number;
}

export interface AgentCursorProps {
  /** Written on the tag beside the pointer. */
  name: string;
  /** Where to go and what to say there. Targets are the data-agent values of elements inside the children. */
  steps: CursorStep[];
  /** Starts it. Set to false to stop where it is. */
  playing?: boolean;
  /** Called on arrival, so the page can react to the press. */
  onStep?: (index: number) => void;
  /** Called after the last step. */
  onDone?: () => void;
  /** Any CSS colour, for the pointer and its tag. */
  color?: string;
  className?: string;
  /** The page it moves around in. */
  children: React.ReactNode;
}

/** Shows an agent working on the page: a named cursor that travels to real elements and presses them. */
export function AgentCursor({
  name,
  steps,
  playing = true,
  onStep,
  onDone,
  color = "var(--brand)",
  className,
  children,
}: AgentCursorProps) {
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(24);
  const y = useMotionValue(24);
  const scale = useMotionValue(1);
  const [at, setAt] = React.useState(-1);
  const [ring, setRing] = React.useState(0);
  const [flip, setFlip] = React.useState(false);
  const calls = React.useRef({ onStep, onDone });
  React.useEffect(() => {
    calls.current = { onStep, onDone };
  });

  React.useEffect(() => {
    if (!playing) return;
    let live = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    void (async () => {
      await wait(500);
      for (const [i, step] of steps.entries()) {
        const box = root.current;
        const el = box?.querySelector(`[data-agent="${step.target}"]`);
        if (!live) return;
        if (!box || !el) continue;
        setAt(i);
        const [a, b] = [box.getBoundingClientRect(), el.getBoundingClientRect()];
        const goal = { x: b.left - a.left + Math.min(b.width * 0.5, 120), y: b.top - a.top + b.height * 0.6 };
        setFlip(a.left + goal.x + 170 > window.innerWidth);
        const far = Math.hypot(goal.x - x.get(), goal.y - y.get());
        const duration = reduced ? 0 : Math.min(1.1, 0.35 + far / 620);
        // Two different curves make the path bend a little, the way a hand does.
        await Promise.all([
          animate(x, goal.x, { duration, ease: [0.3, 0, 0.1, 1] }),
          animate(y, goal.y, { duration, ease: [0.55, 0, 0.2, 1] }),
        ]);
        if (!live) return;
        await animate(scale, 0.82, { duration: 0.09 });
        setRing((n) => n + 1);
        calls.current.onStep?.(i);
        void animate(scale, 1, { type: "spring", duration: 0.4, bounce: 0.4 });
        await wait(step.stay ?? 700);
      }
      if (live) calls.current.onDone?.();
    })();
    return () => {
      live = false;
    };
  }, [playing, reduced, scale, steps, x, y]);

  return (
    <div ref={root} data-slot="agent-cursor" className={cn("relative", className)}>
      {children}
      <motion.div
        aria-hidden="true"
        style={{ x, y, color }}
        className={cn(
          "pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-300",
          playing ? "opacity-100" : "opacity-0",
        )}
      >
        {ring && !reduced ? (
          <motion.span
            key={ring}
            initial={{ scale: 0.3, opacity: 0.35 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute -top-5 -left-5 size-10 rounded-full bg-current"
          />
        ) : null}
        <motion.svg
          viewBox="0 0 20 20"
          style={{ scale, transformOrigin: "2px 2px" }}
          className="block size-5 drop-shadow-[0_2px_3px_rgb(0_0_0/0.25)]"
        >
          <path
            d="M2.2 3.4c-.3-.8.4-1.5 1.2-1.2l13.2 5c.9.3.9 1.6 0 1.9l-5.4 2.1-2.1 5.4c-.3.9-1.6.9-1.9 0L2.2 3.4Z"
            fill="currentColor"
            stroke="#fff"
            strokeWidth="1.4"
          />
        </motion.svg>
        <span
          style={{ backgroundColor: color }}
          className={cn(
            "absolute top-4.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white",
            flip ? "right-full rounded-tr-md" : "left-4 rounded-tl-md",
          )}
        >
          <Swap id={at}>{steps[at]?.say ?? name}</Swap>
        </span>
      </motion.div>
      <p role="status" className="sr-only">
        {at >= 0 ? `${name}: ${steps[at]?.say}` : ""}
      </p>
    </div>
  );
}
