"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface SkeletonMorphProps {
  /** Turn on when the real thing has arrived. */
  ready: boolean;
  /** The real thing. It is laid out from the start, so the placeholder is exactly its size. */
  children: React.ReactNode;
  /** Order in the group. Later ones settle a moment after. */
  order?: number;
  /** Shape of the placeholder, such as rounded-full. */
  shape?: string;
  className?: string;
}

/** Wrap each part. Its grey shape shrinks into the text or picture that takes its place. */
export function SkeletonMorph({ ready, children, order = 0, shape = "rounded-lg", className }: SkeletonMorphProps) {
  const reduced = useReducedMotion();
  const delay = ready ? order * 0.06 : 0;
  return (
    <span data-slot="skeleton-morph" aria-busy={!ready} className={cn("relative block", className)}>
      <motion.span
        initial={false}
        animate={ready ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: "blur(6px)", scale: reduced ? 1 : 0.98 }}
        transition={{ duration: 0.32, ease: [0.2, 0, 0, 1], delay }}
        inert={!ready}
        className="block"
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: ready ? 0 : 1, scaleY: ready && !reduced ? 0.6 : 1, filter: ready ? "blur(4px)" : "blur(0px)" }}
        transition={{ duration: 0.28, ease: [0.2, 0, 0, 1], delay }}
        className={cn("pointer-events-none absolute inset-0 overflow-hidden bg-accent", shape)}
      >
        <span className="absolute inset-0 animate-[skeleton-light_1.6s_linear_infinite] bg-[linear-gradient(100deg,transparent_30%,color-mix(in_srgb,var(--bg)_70%,transparent)_50%,transparent_70%)] motion-reduce:hidden" />
      </motion.span>
      <style href="skeleton-morph" precedence="low">
        {"@keyframes skeleton-light{from{transform:translateX(-100%)}to{transform:translateX(100%)}}"}
      </style>
    </span>
  );
}
