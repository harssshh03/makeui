"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Swap, useCopy, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends Omit<React.ComponentProps<"button">, "value" | "children"> {
  /** The text that is copied. */
  value: string;
  /** Words beside the icon. Leave it out for an icon alone. */
  label?: string;
}

/** Two sheets of paper that slide together and turn into a tick. */
export function CopyButton({ value, label, className, ...props }: CopyButtonProps) {
  const { copied, copy } = useCopy();
  const spring = useSettle();
  const on = copied === value;
  const sheet = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <button
      type="button"
      data-slot="copy-button"
      aria-label={label ? undefined : on ? "Copied" : "Copy"}
      onClick={() => void copy(value)}
      className={cn(
        "inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-accent text-sm font-medium text-fg outline-none transition-[background-color,scale] duration-150 hover:bg-line-strong active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
        label && "px-4",
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4.5 overflow-visible">
        <motion.path {...sheet} d="M12.5 6V4.5A1.5 1.5 0 0 0 11 3H4.5A1.5 1.5 0 0 0 3 4.5V11a1.5 1.5 0 0 0 1.5 1.5H6" initial={false} animate={on ? { x: 3, y: 3, opacity: 0 } : { x: 0, y: 0, opacity: 1 }} transition={spring} />
        <motion.rect {...sheet} x="7" y="7" width="10" height="10" rx="1.5" initial={false} animate={on ? { x: -2, y: -2, opacity: 0, scale: 0.8 } : { x: 0, y: 0, opacity: 1, scale: 1 }} transition={spring} />
        <motion.path {...sheet} strokeWidth={2.2} d="m4.5 10.5 3.7 3.7 7.3-8" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={on ? { duration: 0.28, delay: 0.08, ease: [0.2, 0, 0, 1] } : { duration: 0.1 }} />
      </svg>
      {label ? <Swap id={on ? "yes" : "no"}>{on ? "Copied" : label}</Swap> : null}
      <span role="status" className="sr-only">{on ? "Copied" : ""}</span>
    </button>
  );
}
