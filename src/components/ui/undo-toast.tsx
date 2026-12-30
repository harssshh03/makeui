"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface UndoToastProps {
  /** What just went away. Null hides the toast. */
  message: string | null;
  /** Puts it back. */
  onUndo: () => void;
  /** Time ran out, so it is really gone. */
  onExpire: () => void;
  /** Seconds to change your mind. */
  seconds?: number;
  className?: string;
}

/** The ring shows the time that is left. Pointing at it stops the clock. */
export function UndoToast({ message, onUndo, onExpire, seconds = 6, className }: UndoToastProps) {
  return (
    <div role="status" data-slot="undo-toast" className={cn("flex h-13 justify-center text-sm", className)}>
      <AnimatePresence>
        {message ? (
          <motion.div key={message} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={settle}>
            <Clock message={message} seconds={seconds} onUndo={onUndo} onExpire={onExpire} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Clock({ message, seconds, onUndo, onExpire }: { message: string; seconds: number; onUndo: () => void; onExpire: () => void }) {
  const [left, setLeft] = React.useState(seconds * 10);
  const [held, setHeld] = React.useState(false);
  const end = React.useEffectEvent(onExpire);
  React.useEffect(() => {
    if (held) return;
    const timer = setInterval(() => setLeft((n) => n - 1), 100);
    return () => clearInterval(timer);
  }, [held]);
  React.useEffect(() => {
    if (left <= 0) end();
  }, [left]);
  return (
    <div
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="flex h-13 items-center gap-3 rounded-full bg-bg pr-1.5 pl-3 text-fg shadow-[var(--shadow-tactile-raised)]"
    >
      <span aria-hidden="true" className="relative grid size-7 place-items-center text-xs font-semibold tabular-nums">
        <svg viewBox="0 0 28 28" className="absolute inset-0 -rotate-90">
          <circle cx="14" cy="14" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.2" />
          <circle cx="14" cy="14" r="12" fill="none" pathLength={1} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={`${Math.max(0, left / (seconds * 10))} 1`} className="transition-[stroke-dasharray] duration-100 ease-linear" />
        </svg>
        {Math.max(0, Math.ceil(left / 10))}
      </span>
      <span className="font-medium whitespace-nowrap">{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="h-10 cursor-pointer rounded-full border-0 bg-accent px-4 font-semibold text-fg outline-none transition-[background-color,scale] duration-150 hover:bg-line-strong focus-visible:bg-brand/14 active:scale-[0.96]"
      >
        Undo
      </button>
    </div>
  );
}
