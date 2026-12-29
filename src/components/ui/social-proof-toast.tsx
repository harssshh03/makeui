"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { Btn, Face, settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SocialProofEvent {
  id: string;
  name: string;
  /** What they did. */
  text: string;
  /** When, in words. */
  when: string;
}

export interface SocialProofToastProps {
  /** Things that really happened. Never make these up. */
  events: SocialProofEvent[];
  /** Seconds each one stays. */
  stay?: number;
  /** Seconds of quiet between two. */
  gap?: number;
  onDismiss?: () => void;
  className?: string;
}

/** Comes, stays a while, goes. Pointing at it holds it, and closing it means no more. */
export function SocialProofToast({ events, stay = 5, gap = 3, onDismiss, className }: SocialProofToastProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(0);
  const [shown, setShown] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [off, setOff] = React.useState(false);
  React.useEffect(() => {
    if (held || off) return;
    const timer = setTimeout(
      () => {
        if (shown) return setShown(false);
        setAt((n) => (n + 1) % Math.max(1, events.length));
        setShown(true);
      },
      (shown ? stay : gap) * 1000,
    );
    return () => clearTimeout(timer);
  }, [events.length, gap, held, off, shown, stay]);
  const event = events[at];
  return (
    <div aria-live="off" data-slot="social-proof-toast" className={cn("h-17 w-full max-w-80 text-left text-sm text-fg", className)}>
      <AnimatePresence mode="wait">
        {shown && !off && event ? (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: reduced ? 0 : 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : 10, scale: 0.97 }}
            transition={settle}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            className="group flex items-center gap-3 rounded-[20px] bg-bg p-3 shadow-[var(--shadow-tactile-raised)]"
          >
            <Face name={event.name} className="size-10 text-[13px]" />
            <p className="m-0 min-w-0 flex-1 leading-snug">
              <span className="font-semibold">{event.name.split(" ")[0]}</span> {event.text}
              <span className="block text-[13px] text-muted-foreground">{event.when}</span>
            </p>
            <Btn
              size="icon"
              tone="quiet"
              aria-label="Do not show these"
              onClick={() => {
                setOff(true);
                onDismiss?.();
              }}
              className="text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
            >
              <XIcon weight="bold" className="size-3.5" />
            </Btn>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
