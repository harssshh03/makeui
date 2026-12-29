"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Btn, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ConfirmMorphProps {
  /** Words on the button. */
  label: string;
  icon?: React.ReactNode;
  /** The question, short. */
  question?: string;
  /** Words on the button that does it. */
  confirm?: string;
  cancel?: string;
  onConfirm: () => void;
  className?: string;
}

/** The button turns into the question. The way out sits where your pointer already is. */
export function ConfirmMorph({
  label,
  icon,
  question = "Sure?",
  confirm = "Delete",
  cancel = "Keep",
  onConfirm,
  className,
}: ConfirmMorphProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.42, bounce: 0.15 } as const);
  const [asking, setAsking] = React.useState(false);
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.06 } } };
  return (
    <motion.div
      layout={!reduced}
      data-slot="confirm-morph"
      onKeyDown={(e) => e.key === "Escape" && setAsking(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAsking(false)}
      transition={spring}
      style={{ borderRadius: 16 }}
      className={cn("inline-flex h-11 items-center overflow-hidden text-sm font-medium whitespace-nowrap", asking ? "bg-bg p-1 shadow-[var(--shadow-tactile-raised)]" : "bg-accent", className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {asking ? (
          <motion.div key="ask" layout={reduced ? false : "position"} {...fade} transition={spring} className="flex items-center gap-1">
            <Btn autoFocus tone="quiet" onClick={() => setAsking(false)}>{cancel}</Btn>
            <span className="px-2 text-fg">{question}</span>
            <Btn
              className="bg-destructive text-white hover:bg-destructive/85"
              onClick={() => {
                setAsking(false);
                onConfirm();
              }}
            >
              {confirm}
            </Btn>
          </motion.div>
        ) : (
          <motion.button
            key="button"
            type="button"
            layout={reduced ? false : "position"}
            {...fade}
            transition={spring}
            onClick={() => setAsking(true)}
            className="flex h-full cursor-pointer items-center gap-2 border-0 bg-transparent px-5 text-fg outline-none focus-visible:bg-line-strong focus-visible:shadow-none"
          >
            {icon}
            {label}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
