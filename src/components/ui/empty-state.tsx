"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  /** What is missing. */
  title: string;
  /** Why, and what will appear here. */
  children?: React.ReactNode;
  /** The way out: usually one button. */
  action?: React.ReactNode;
  /** Icon on the front card. */
  icon?: React.ReactNode;
  className?: string;
}

/** Three blank cards that fan out a little when you come near. */
export function EmptyState({ title, children, action, icon, className }: EmptyStateProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div data-slot="empty-state" initial="rest" whileHover={reduced ? undefined : "near"} className={cn("flex w-full max-w-80 flex-col items-center text-center text-sm text-fg", className)}>
      <div aria-hidden="true" className="relative mb-5 h-26 w-44">
        {[-1, 1, 0].map((side) => (
          <motion.span
            key={side}
            variants={{ rest: { rotate: side * 7, x: side * 26, y: Math.abs(side) * 5 }, near: { rotate: side * 13, x: side * 42, y: Math.abs(side) * 7 - (side ? 0 : 4) } }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className={cn("absolute top-1 left-1/2 -ml-9 flex h-23 w-18 flex-col rounded-2xl bg-bg p-2.5 shadow-[var(--shadow-tactile-surface)]", side && "opacity-75")}
          >
            {side === 0 && icon ? (
              <span className="m-auto text-muted-foreground [&>svg]:size-7">{icon}</span>
            ) : (
              <>
                <span className="h-9 rounded-lg bg-accent" />
                <span className="mt-2 h-1.5 w-4/5 rounded-full bg-accent" />
                <span className="mt-1.5 h-1.5 w-1/2 rounded-full bg-accent" />
              </>
            )}
          </motion.span>
        ))}
      </div>
      <h3 className="m-0 text-base font-semibold tracking-tight">{title}</h3>
      {children ? <p className="m-0 mt-1 leading-relaxed text-balance text-muted-foreground">{children}</p> : null}
      {action ? <div className="mt-5 flex gap-2">{action}</div> : null}
    </motion.div>
  );
}
