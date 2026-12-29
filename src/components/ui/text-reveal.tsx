"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

import { cn } from "@/lib/utils";

export interface TextRevealProps {
  children: string;
  /** The box that scrolls, when it is not the page. */
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/** Follows your scroll both ways, so you can read back as well as on. */
export function TextReveal({ children, container, className }: TextRevealProps) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, container, offset: ["start 0.9", "end 0.45"] });
  const words = children.split(" ");
  return (
    <p ref={ref} data-slot="text-reveal" className={cn("m-0 text-2xl leading-snug font-medium tracking-[-0.02em] text-pretty text-fg", className)}>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <Word progress={scrollYProgress} from={i / words.length} to={(i + 2.5) / (words.length + 1.5)}>
            {word}
          </Word>{" "}
        </React.Fragment>
      ))}
    </p>
  );
}

function Word({ children, progress, from, to }: { children: string; progress: MotionValue<number>; from: number; to: number }) {
  const reduced = useReducedMotion();
  const opacity = useTransform(progress, [from, to], [0.18, 1]);
  return <motion.span style={{ opacity: reduced ? 1 : opacity }}>{children}</motion.span>;
}
