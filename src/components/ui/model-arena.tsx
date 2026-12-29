"use client";

import { motion } from "motion/react";
import { CheckCircleIcon } from "@phosphor-icons/react";

import { Btn, Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ArenaAnswer {
  /** Stays hidden until somebody votes. */
  model: string;
  text: string;
}

export interface ModelArenaProps {
  /** What both were asked. */
  question: string;
  /** Two answers, in random order. */
  answers: [ArenaAnswer, ArenaAnswer];
  /** The table, any order. */
  scores: { model: string; score: number }[];
  /** Index of the winner, "same", or null before the vote. */
  vote: 0 | 1 | "same" | null;
  /** Called with the vote. */
  onVote: (vote: 0 | 1 | "same") => void;
  /** Called for the next pair. */
  onNext?: () => void;
  className?: string;
}

/** No names until you have voted. Then they show, and the table moves. */
export function ModelArena({ question, answers, scores, vote, onVote, onNext, className }: ModelArenaProps) {
  const spring = useSettle();
  const voted = vote !== null;
  const table = [...scores].sort((a, b) => b.score - a.score);
  return (
    <Panel data-slot="model-arena" className={cn("@container max-w-lg p-2.5", className)}>
      <h3 className="m-0 px-2.5 pt-1.5 pb-3 text-[15px] leading-snug font-semibold tracking-[-0.01em]">{question}</h3>
      <div className="grid gap-2 @sm:grid-cols-2">
        {answers.map((a, i) => {
          const won = vote === i;
          return (
            <button
              key={i}
              type="button"
              disabled={voted}
              aria-label={`${i ? "Second" : "First"} answer is better: ${a.text}`}
              onClick={() => onVote(i as 0 | 1)}
              className={cn(
                "flex cursor-pointer flex-col rounded-2xl border-0 p-3.5 text-left text-sm text-fg outline-none transition-[background-color,opacity] duration-200 focus-visible:bg-brand/14 disabled:cursor-default",
                won ? "bg-brand/16" : "bg-surface enabled:hover:bg-accent",
                voted && !won && vote !== "same" && "opacity-55",
              )}
            >
              <span className="flex-1 leading-relaxed text-body">{a.text}</span>
              <span className="mt-3 flex h-6 items-center gap-2 font-medium">
                <Swap id={voted ? "name" : "vote"}>{voted ? a.model : "This one"}</Swap>
                {won ? <CheckCircleIcon weight="fill" className="size-4.5 text-brand" /> : null}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-1 flex justify-center">
        <Btn tone="quiet" onClick={() => (voted ? onNext?.() : onVote("same"))}>
          <Swap id={voted ? "next" : "same"}>{voted ? "Next pair" : "Both the same"}</Swap>
        </Btn>
      </div>
      <ol className="m-0 mt-1 list-none p-0 px-2.5 pb-1.5">
        {table.map((s, n) => (
          <motion.li key={s.model} layout="position" transition={spring} className="flex h-9 items-center gap-3">
            <span className="w-4 text-muted-foreground tabular-nums">{n + 1}</span>
            <span className="flex-1 font-medium">{s.model}</span>
            <span className="text-body tabular-nums">
              <Swap id={s.score}>{s.score}</Swap>
            </span>
          </motion.li>
        ))}
      </ol>
    </Panel>
  );
}
