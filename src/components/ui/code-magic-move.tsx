"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";

import { INK, tint } from "@/components/ui/code-kit";
import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CodeMagicMoveProps {
  /** The same code at different moments, first to last. */
  steps: { code: string; note?: string }[];
  className?: string;
}

/** Splits code so a word that is in both versions keeps its name, and so its element. */
function pieces(code: string) {
  const seen = new Map<string, number>();
  const name = (text: string) => {
    const n = (seen.get(text) ?? 0) + 1;
    seen.set(text, n);
    return `${text}#${n}`;
  };
  return tint(code).flatMap((line, i) => [
    ...(i ? [{ id: name("\n"), text: "\n", ink: "plain" as const }] : []),
    ...line.flatMap((bit) => bit.text.split(/(\s+)/).filter(Boolean).map((text) => ({ id: name(text), text, ink: bit.ink }))),
  ]);
}

/** Words that stay travel to their new place. Only what is new fades in. */
export function CodeMagicMove({ steps, className }: CodeMagicMoveProps) {
  const spring = useSettle();
  const [at, setAt] = React.useState(0);
  const step = steps[at] ?? steps[0]!;
  const rows = Math.max(...steps.map((s) => s.code.split("\n").length));
  return (
    <figure
      tabIndex={0}
      data-slot="code-magic-move"
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (by) setAt(Math.min(steps.length - 1, Math.max(0, at + by)));
      }}
      className={cn("m-0 w-full overflow-hidden rounded-3xl bg-bg p-5 text-sm text-fg shadow-[var(--shadow-tactile-surface)] outline-none focus-visible:shadow-[var(--focus-ring)]", className)}
    >
      <pre className="m-0 overflow-x-auto bg-transparent p-0 font-mono text-[13px] leading-6 [scrollbar-width:none]" style={{ minHeight: rows * 24 }}>
        <code className="relative block w-max min-w-full">
          <AnimatePresence mode="popLayout" initial={false}>
            {pieces(step.code).map((p) =>
              /^\s+$/.test(p.text) ? (
                <span key={p.id}>{p.text}</span>
              ) : (
                <motion.span
                  key={p.id}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.25, delay: 0.12 } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={spring}
                  className={cn("inline-block", INK[p.ink])}
                >
                  {p.text}
                </motion.span>
              ),
            )}
          </AnimatePresence>
        </code>
      </pre>
      <figcaption className="mt-4 flex items-center gap-2">
        <span aria-live="polite" className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
          {step.note}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {at + 1} of {steps.length}
        </span>
        <Btn size="icon" aria-label="Back" disabled={at === 0} onClick={() => setAt(at - 1)}>
          <ArrowLeftIcon weight="bold" className="size-3.5" />
        </Btn>
        <Btn size="icon" aria-label="Next" disabled={at === steps.length - 1} onClick={() => setAt(at + 1)}>
          <ArrowRightIcon weight="bold" className="size-3.5" />
        </Btn>
      </figcaption>
    </figure>
  );
}
