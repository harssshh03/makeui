"use client";

import { AnimatePresence, motion } from "motion/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TextMorphProps {
  children: string;
  className?: string;
}

/** Letters both words have in common walk over. The rest fade in where they are needed. */
export function TextMorph({ children, className }: TextMorphProps) {
  const spring = useSettle();
  const seen = new Map<string, number>();
  const letters = [...children].map((text) => {
    const n = (seen.get(text) ?? 0) + 1;
    seen.set(text, n);
    return { id: `${text}${n}`, text };
  });
  return (
    <span data-slot="text-morph" className={cn("relative inline-flex whitespace-pre", className)}>
      <span className="sr-only" aria-live="polite">
        {children}
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        {letters.map((l) => (
          <motion.span
            key={l.id}
            aria-hidden="true"
            layout="position"
            initial={{ opacity: 0, scale: 0.7, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.7, filter: "blur(3px)" }}
            transition={{ ...spring, opacity: { duration: 0.16 }, filter: { duration: 0.16 } }}
            className="inline-block"
          >
            {l.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}
