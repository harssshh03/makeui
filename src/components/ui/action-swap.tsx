"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SwapAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Quiet for the way back, solid for the way forward. */
  tone?: "solid" | "quiet";
}

export interface ActionSwapProps {
  /** Two or more actions that take turns. */
  actions: SwapAction[];
  /** Id of the one that shows. */
  value: string;
  /** Called with the action that was pressed. Move to the next one here. */
  onPress: (action: SwapAction) => void;
  className?: string;
}

/** Actions that take turns in one place, so Follow can become Following without anything jumping. */
export function ActionSwap({ actions, value, onPress, className }: ActionSwapProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.4, bounce: 0.14 } as const);
  const at = Math.max(0, actions.findIndex((a) => a.id === value));
  const now = actions[at]!;
  return (
    <motion.button
      type="button"
      layout={!reduced}
      data-slot="action-swap"
      onClick={() => onPress(now)}
      transition={spring}
      style={{ borderRadius: 22 }}
      className={cn(
        "relative inline-flex h-11 cursor-pointer items-center overflow-hidden border-0 px-5 text-sm font-medium whitespace-nowrap outline-none transition-colors duration-250 focus-visible:shadow-[var(--focus-ring)]",
        now.tone === "quiet" ? "tactile-soft bg-accent text-fg hover:bg-line-strong" : "tactile bg-key text-key-fg hover:brightness-108",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={now.id}
          layout={reduced ? false : "position"}
          initial={reduced ? { opacity: 0 } : { y: 26, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: -26, opacity: 0 }}
          transition={spring}
          className="flex items-center gap-2"
        >
          {now.icon}
          {now.label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
