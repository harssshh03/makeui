"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowUUpLeftIcon, LockSimpleIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Fold, Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ContextPiece {
  id: string;
  label: string;
  tokens: number;
  /** What the model no longer knows when this one is gone. */
  loses?: string;
  /** Cannot be dropped. */
  fixed?: boolean;
}

export interface ContextWindowProps {
  /** How many tokens fit. */
  size: number;
  /** What is in there, in the order it is sent. */
  pieces: ContextPiece[];
  /** Ids that were taken out. */
  dropped: string[];
  /** Called when one is taken out or put back. */
  onDroppedChange: (dropped: string[]) => void;
  className?: string;
}

const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n < 10000 ? 1 : 0)}k` : String(n));

/** One bar is the whole memory. Take a piece out and you read right away what will be forgotten. */
export function ContextWindow({ size, pieces, dropped, onDroppedChange, className }: ContextWindowProps) {
  const spring = useSettle();
  const [on, setOn] = React.useState<string | null>(null);
  const used = pieces.filter((p) => !dropped.includes(p.id)).reduce((sum, p) => sum + p.tokens, 0);
  const share = used / size;
  const shade = (i: number) => `color-mix(in srgb, var(--brand) ${Math.round(100 - (i / Math.max(1, pieces.length - 1)) * 68)}%, var(--bg))`;
  return (
    <Panel data-slot="context-window" className={className} onPointerLeave={() => setOn(null)}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="m-0 text-2xl font-semibold tracking-[-0.03em] tabular-nums">{Math.round(share * 100)}% full</h3>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {short(used)} of {short(size)} tokens
        </span>
      </div>
      <div role="img" aria-label={`${short(used)} of ${short(size)} tokens used`} className="mt-4 flex h-11 gap-0.5 overflow-hidden rounded-2xl bg-accent">
        {pieces.map((p, i) => (
          <motion.span
            key={p.id}
            initial={false}
            animate={{ width: dropped.includes(p.id) ? "0%" : `${(p.tokens / size) * 100}%`, opacity: on && on !== p.id ? 0.35 : 1 }}
            transition={spring}
            onPointerEnter={() => setOn(p.id)}
            style={{ background: shade(i) }}
            className="block h-full"
          />
        ))}
      </div>
      <p role="status" className={cn("m-0 mt-2 min-h-5 text-[13px]", share > 0.85 ? "font-medium text-fg" : "text-muted-foreground")}>
        {share > 0.85 ? "Nearly full. Old messages will be forgotten soon" : `Room for ${short(size - used)} more`}
      </p>
      <ul className="-mx-2.5 m-0 mt-2 list-none p-0">
        {pieces.map((p, i) => {
          const out = dropped.includes(p.id);
          return (
            <li key={p.id} onPointerEnter={() => !out && setOn(p.id)} className={cn("flex min-h-11 items-center gap-3 rounded-xl py-1 pr-1.5 pl-2.5 transition-colors", on === p.id && !out && "bg-surface")}>
              <span aria-hidden="true" style={{ background: out ? "var(--line-strong)" : shade(i) }} className="size-3 shrink-0 rounded-[4px] transition-colors" />
              <span className="min-w-0 flex-1 leading-snug">
                <span className={cn("block transition-colors", out && "text-muted-foreground")}>{p.label}</span>
                <Fold open={out}>
                  <span className="text-[13px] text-body">{p.loses}</span>
                </Fold>
              </span>
              <span className={cn("text-[13px] tabular-nums", out ? "text-muted-foreground line-through" : "text-body")}>{short(p.tokens)}</span>
              {p.fixed ? (
                <span className="grid size-8 place-items-center text-muted-foreground">
                  <LockSimpleIcon weight="fill" aria-label="Always there" className="size-3.5" />
                </span>
              ) : (
                <Btn size="icon" tone="quiet" aria-label={out ? `Put back: ${p.label}` : `Take out: ${p.label}`} onClick={() => onDroppedChange(out ? dropped.filter((d) => d !== p.id) : [...dropped, p.id])}>
                  <Swap id={out ? "back" : "out"}>{out ? <ArrowUUpLeftIcon weight="bold" className="size-3.5" /> : <XIcon weight="bold" className="size-3" />}</Swap>
                </Btn>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
