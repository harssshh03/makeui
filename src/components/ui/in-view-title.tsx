"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface InViewTitleProps {
  children: string;
  as?: "h1" | "h2" | "h3" | "p";
  /** Seconds between two words. */
  gap?: number;
  className?: string;
}

/** Each word comes up from behind its own line. Screen readers get the whole sentence. */
export function InViewTitle({ children, as: Tag = "h2", gap = 0.05, className }: InViewTitleProps) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <Tag ref={ref} data-slot="in-view-title" aria-label={children} className={cn("m-0 text-3xl leading-[1.12] font-semibold tracking-[-0.035em] text-balance text-fg", className)}>
      {children.split(" ").map((word, i) => (
        <React.Fragment key={i}>
          {i ? " " : null}
          <span aria-hidden="true" className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-bottom">
            <motion.span
              initial={false}
              animate={seen || reduced ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 4 }}
              transition={reduced ? still : { duration: 0.6, delay: seen ? i * gap : 0, ease: [0.2, 0.8, 0.2, 1] }}
              className="inline-block origin-bottom-left"
            >
              {word}
            </motion.span>
          </span>
        </React.Fragment>
      ))}
    </Tag>
  );
}
