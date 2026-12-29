"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface BadgeProps {
  /** What the colour means. */
  tone?: "plain" | "brand" | "good" | "careful" | "bad";
  /** A dot or a small icon in front. */
  mark?: "dot" | "live" | React.ReactElement;
  size?: "sm" | "md";
  children: string | number;
  className?: string;
}

const LOOKS = {
  plain: "bg-accent text-body",
  brand: "bg-brand/14 text-brand-text",
  good: "bg-success/14 text-success",
  careful: "bg-[#e8a20c]/18 text-[#8a5a00] dark:text-[#f3c14b]",
  bad: "bg-destructive/12 text-destructive",
} as const;

/** When the state changes, the word changes in place and the badge follows its width. */
export function Badge({ tone = "plain", mark, size = "md", children, className }: BadgeProps) {
  const spring = useSettle();
  return (
    <motion.span
      layout
      data-slot="badge"
      transition={spring}
      style={{ borderRadius: 999 }}
      className={cn(
        "inline-flex items-center overflow-hidden font-medium whitespace-nowrap tabular-nums transition-colors duration-250",
        size === "sm" ? "h-5.5 gap-1.5 px-2 text-xs" : "h-7 gap-1.5 px-2.5 text-[13px]",
        LOOKS[tone],
        className,
      )}
    >
      {mark === "dot" || mark === "live" ? (
        <motion.span layout="position" transition={spring} aria-hidden="true" className="relative size-1.5 rounded-full bg-current">
          {mark === "live" ? <span className="absolute inset-0 animate-ping rounded-full bg-current motion-reduce:hidden" /> : null}
        </motion.span>
      ) : mark ? (
        <motion.span layout="position" transition={spring} aria-hidden="true" className="-ml-0.5 [&>svg]:size-3.5">
          {mark}
        </motion.span>
      ) : null}
      <motion.span layout="position" transition={spring}>
        <Swap id={children}>{children}</Swap>
      </motion.span>
    </motion.span>
  );
}
