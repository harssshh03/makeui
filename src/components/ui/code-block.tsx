"use client";

import * as React from "react";
import { CheckIcon, CopyIcon, FileCodeIcon } from "@phosphor-icons/react";

import { Line, tint } from "@/components/ui/code-kit";
import { Btn, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  /** File name for the top. */
  name?: string;
  /** Lines to point at, counted from 1. */
  marks?: number[];
  /** Lines that are new or gone, counted from 1. */
  added?: number[];
  removed?: number[];
  /** Hide line numbers for short snippets. */
  numbers?: boolean;
  /** Fold after this many lines. */
  fold?: number;
  className?: string;
}

/** Press a line number to mark it, so you can say “look at line 4” and mean it. */
export function CodeBlock({ code, name, marks: start = [], added = [], removed = [], numbers = true, fold, className }: CodeBlockProps) {
  const { copied, copy } = useCopy();
  const [marks, setMarks] = React.useState(start);
  const [open, setOpen] = React.useState(false);
  const lines = React.useMemo(() => tint(code), [code]);
  const shown = fold && !open ? lines.slice(0, fold) : lines;
  const more = lines.length - shown.length;
  return (
    <figure data-slot="code-block" className={cn("group relative m-0 w-full min-w-0 overflow-hidden rounded-2xl bg-bg text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      {name ? (
        <figcaption className="flex h-11 items-center gap-2 pr-2 pl-4 text-[13px] text-muted-foreground">
          <FileCodeIcon className="size-4" />
          <span className="min-w-0 flex-1 truncate">{name}</span>
        </figcaption>
      ) : null}
      <Btn tone="quiet" size="icon" aria-label={copied ? "Copied" : "Copy code"} onClick={() => copy(code)} className="absolute top-1.5 right-1.5 z-10 bg-bg">
        <Swap id={copied ? "yes" : "no"}>{copied ? <CheckIcon weight="bold" className="size-4 text-success" /> : <CopyIcon className="size-4" />}</Swap>
      </Btn>
      <div className={cn("overflow-x-auto pb-3 [scrollbar-width:thin]", !name && "pt-3")}>
        <pre className="m-0 w-max min-w-full bg-transparent p-0 font-mono text-[13px] leading-6">
          <code>
            {shown.map((bits, i) => {
              const n = i + 1;
              const isNew = added.includes(n);
              const isGone = removed.includes(n);
              return (
                <span
                  key={i}
                  className={cn("flex pr-12 transition-colors duration-150", !numbers && "pl-4", isNew ? "bg-success/12" : isGone ? "bg-destructive/12" : marks.includes(n) && "bg-brand/12")}
                >
                  {numbers ? (
                    <button
                      type="button"
                      aria-label={`Highlight line ${n}`}
                      aria-pressed={marks.includes(n)}
                      onClick={() => setMarks((m) => (m.includes(n) ? m.filter((x) => x !== n) : [...m, n]))}
                      className={cn(
                        "sticky left-0 mr-1 w-11 shrink-0 cursor-pointer border-0 bg-transparent p-0 pr-3 text-right font-mono text-xs leading-6 tabular-nums outline-none select-none focus-visible:font-semibold focus-visible:text-brand-text",
                        isNew ? "text-success" : isGone ? "text-destructive" : marks.includes(n) ? "text-brand-text" : "text-muted-foreground/70 hover:text-fg",
                      )}
                    >
                      {isNew ? "+" : isGone ? "−" : n}
                    </button>
                  ) : null}
                  <span className={cn(isGone && "opacity-65")}>{bits.length ? <Line bits={bits} /> : " "}</span>
                </span>
              );
            })}
          </code>
        </pre>
      </div>
      {fold && lines.length > fold ? (
        <Btn tone="quiet" onClick={() => setOpen(!open)} aria-expanded={open} className="h-10 w-full rounded-none">
          {open ? "Show less" : `Show ${more} more lines`}
        </Btn>
      ) : null}
    </figure>
  );
}
