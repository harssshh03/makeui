"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, Panel, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ModelCardProps {
  name: string;
  /** Who made it. */
  by: string;
  /** What it is good at, in one sentence. */
  text: string;
  /** Fills the top of the card. */
  picture?: React.ReactNode;
  /** From 1 to 5. */
  clever: number;
  /** From 1 to 5. */
  fast: number;
  /** Short facts: how much it remembers, what it costs. */
  facts: { label: string; value: string }[];
  /** Called by the button. Leave it out for no button. */
  onPick?: () => void;
  /** It is the one in use. */
  picked?: boolean;
  className?: string;
}

function Dots({ label, value }: { label: string; value: number }) {
  return (
    <div role="img" aria-label={`${label}, ${value} of 5`} className="flex-1">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className="mt-1.5 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={cn("h-1.5 flex-1 rounded-full", n <= value ? "bg-brand" : "bg-accent")} />
        ))}
      </span>
    </div>
  );
}

/** Everything you compare at the same height, so two cards next to each other read like a table. */
export function ModelCard({ name, by, text, picture, clever, fast, facts, onPick, picked = false, className }: ModelCardProps) {
  return (
    <Panel data-slot="model-card" className={cn("flex max-w-xs flex-col p-2.5", className)}>
      {picture ? <div className="relative h-32 overflow-hidden rounded-2xl bg-accent">{picture}</div> : null}
      <div className="flex flex-1 flex-col px-2.5 pt-4 pb-1.5">
        <h3 className="m-0 flex items-baseline gap-2 text-xl leading-tight font-semibold tracking-[-0.03em]">
          {name}
          <span className="text-[13px] font-normal tracking-normal text-muted-foreground">{by}</span>
        </h3>
        <p className="m-0 mt-1.5 min-h-10 leading-snug text-body">{text}</p>
        <div className="mt-4 flex gap-5">
          <Dots label="Clever" value={clever} />
          <Dots label="Fast" value={fast} />
        </div>
        <dl className="m-0 mt-4 flex flex-col gap-1.5">
          {facts.map((f) => (
            <div key={f.label} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{f.label}</dt>
              <dd className="m-0 font-medium tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
        {onPick ? (
          <Btn tone={picked ? "soft" : "solid"} aria-pressed={picked} onClick={onPick} className="mt-5 h-10 w-full">
            <Swap id={picked ? "yes" : "no"}>
              {picked ? <CheckIcon weight="bold" className="size-3.5" /> : null}
              {picked ? "You use this one" : `Use ${name}`}
            </Swap>
          </Btn>
        ) : null}
      </div>
    </Panel>
  );
}
