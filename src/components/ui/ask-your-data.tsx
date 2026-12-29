"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowUpIcon, CaretRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { Btn, Fold, Glow, Panel, Spin, Swap, useCopy, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DataAnswer {
  /** The answer in one sentence. */
  text: string;
  /** What the bars show. */
  data: { label: string; value: number }[];
  /** The query that was run, word for word. */
  query: string;
}

export interface AskYourDataProps {
  /** Null before the first question. */
  answer: DataAnswer | null;
  /** The question the answer belongs to. */
  question?: string;
  /** Called with a new question. */
  onAsk: (question: string) => void;
  /** Shows that it is thinking. */
  busy?: boolean;
  /** Questions to start from, one click each. */
  ideas?: string[];
  /** How a value reads. */
  format?: (value: number) => string;
  className?: string;
}

/** Answer first, chart second. The query stays one click away for whoever wants to check it. */
export function AskYourData({ answer, question, onAsk, busy = false, ideas = [], format = String, className }: AskYourDataProps) {
  const spring = useSettle();
  const { copied, copy } = useCopy();
  const [text, setText] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const max = Math.max(1, ...(answer?.data.map((d) => d.value) ?? []));
  const best = answer?.data.reduce((a, b) => (b.value > a.value ? b : a), answer.data[0]!);
  const ask = (q: string) => {
    if (!q.trim() || busy) return;
    setText("");
    setOpen(false);
    onAsk(q.trim());
  };
  return (
    <Panel data-slot="ask-your-data" className={cn("p-2", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
        className="flex items-center rounded-2xl bg-accent p-1 transition-colors focus-within:bg-brand/10"
      >
        <input value={text} autoComplete="off" aria-label="Your question" placeholder="Ask about your numbers" onChange={(e) => setText(e.target.value)} className="h-10 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm" />
        <Btn type="submit" size="icon" tone="solid" aria-label="Ask" disabled={busy || !text.trim()} className="size-10 rounded-xl">
          {busy ? <Spin /> : <ArrowUpIcon weight="bold" className="size-4" />}
        </Btn>
      </form>
      <div aria-live="polite" aria-busy={busy} className="px-3 pt-4 pb-1">
        <p className="m-0 truncate text-[13px] text-muted-foreground">{busy ? <Glow>{question}</Glow> : question}</p>
        {answer ? (
          <div className={cn("transition-opacity duration-200", busy && "opacity-40")}>
            <p className="m-0 mt-1 text-lg leading-snug font-semibold tracking-[-0.02em] text-balance">{answer.text}</p>
            <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
              {answer.data.map((d, i) => (
                <li key={`${question}-${d.label}`} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-[13px]">
                  <span className="truncate text-body">{d.label}</span>
                  <span className="h-5">
                    <motion.span initial={{ width: 0 }} animate={{ width: `${(d.value / max) * 100}%` }} transition={{ ...spring, delay: spring.duration ? i * 0.04 : 0 }} className={cn("block h-full min-w-1 rounded-md", d === best ? "bg-brand" : "bg-line-strong")} />
                  </span>
                  <span className="min-w-8 text-right font-medium tabular-nums">{format(d.value)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 -ml-2.5 flex items-center">
              <Btn size="sm" tone="quiet" aria-expanded={open} onClick={() => setOpen(!open)}>
                <CaretRightIcon weight="bold" aria-hidden="true" className={cn("size-3 transition-transform duration-200", open && "rotate-90")} />
                The query
              </Btn>
            </div>
            <Fold open={open} className="relative pb-2">
              <pre className="m-0 overflow-x-auto rounded-2xl bg-surface p-3.5 pr-11 font-mono text-xs leading-relaxed text-body">{answer.query}</pre>
              <Btn size="icon" tone="quiet" aria-label="Copy the query" onClick={() => void copy(answer.query)} className="absolute top-1.5 right-1.5">
                <Swap id={copied ? "yes" : "no"}>{copied ? <CheckIcon weight="bold" className="size-3.5" /> : <CopyIcon weight="bold" className="size-3.5" />}</Swap>
              </Btn>
            </Fold>
          </div>
        ) : null}
      </div>
      {ideas.length ? (
        <div className="flex flex-wrap gap-1 px-1 pt-1 pb-1">
          {ideas.map((i) => (
            <Btn key={i} size="sm" tone="quiet" disabled={busy} onClick={() => ask(i)}>
              {i}
            </Btn>
          ))}
        </div>
      ) : null}
    </Panel>
  );
}
