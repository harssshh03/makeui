"use client";

import * as React from "react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { Btn, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DescriptionListProps {
  title: string;
  note?: string;
  items: {
    label: string;
    value: React.ReactNode;
    /** Text to copy. Adds a small button. */
    copy?: string;
  }[];
  className?: string;
}

/** Labels keep to one column, so your eye can run down it. */
export function DescriptionList({ title, note, items, className }: DescriptionListProps) {
  const { copied, copy } = useCopy();
  return (
    <section data-slot="description-list" className={cn("@container w-full rounded-4xl bg-bg p-4 text-sm text-fg", className)}>
      <header className="px-4 pt-4 pb-5">
        <h2 className="m-0 text-xl font-semibold tracking-[-0.025em]">{title}</h2>
        {note ? <p className="mt-1 mb-0 text-muted-foreground">{note}</p> : null}
      </header>
      <dl className="m-0">
        {items.map((item) => (
          <div key={item.label} className="group grid min-h-12 items-start gap-x-6 rounded-2xl px-4 py-3 odd:bg-accent/60 @md:grid-cols-[10rem_1fr] @3xl:grid-cols-[16rem_1fr]">
            <dt className="leading-6 text-muted-foreground">{item.label}</dt>
            <dd className="m-0 flex min-w-0 items-start justify-between gap-3 leading-6">
              <span className="min-w-0">{item.value}</span>
              {item.copy ? (
                <Btn size="icon" tone="quiet" aria-label={copied === item.copy ? "Copied" : `Copy ${item.label.toLowerCase()}`} onClick={() => copy(item.copy!)} className="-my-1">
                  <Swap id={copied === item.copy ? "yes" : "no"}>{copied === item.copy ? <CheckIcon weight="bold" className="size-4 text-success" /> : <CopyIcon className="size-4" />}</Swap>
                </Btn>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
