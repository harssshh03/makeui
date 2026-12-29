"use client";

import * as React from "react";

import { Face } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Investor {
  name: string;
  firm: string;
  mark?: React.ReactNode;
  quote?: string;
}

export interface InvestorsProps {
  title: string;
  /** The round in a line, such as “$12M, led by Northline”. */
  round: string;
  /** Those with a quote are shown big. */
  investors: Investor[];
  className?: string;
}

/** Those who said something get a card. The others get a line. */
export function Investors({ title, round, investors, className }: InvestorsProps) {
  const loud = investors.filter((i) => i.quote);
  const quiet = investors.filter((i) => !i.quote);
  return (
    <section data-slot="investors" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <header className="px-5 pt-7 pb-8 @3xl:px-7 @3xl:pt-10">
        <p className="m-0 mb-3 text-muted-foreground">{round}</p>
        <h2 className="m-0 max-w-[18ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
      </header>
      <ul className="m-0 grid list-none gap-3 p-0 @xl:grid-cols-2">
        {loud.map((i) => (
          <li key={i.name} className="flex flex-col justify-between gap-10 rounded-[22px] bg-accent p-6">
            <p className="m-0 text-lg leading-snug font-medium tracking-[-0.02em] text-pretty">“{i.quote}”</p>
            <div className="flex items-center gap-3">
              <Face name={i.name} className="size-10 text-sm" />
              <span className="min-w-0 flex-1">
                <b className="block font-medium">{i.name}</b>
                <span className="block text-muted-foreground">{i.firm}</span>
              </span>
              <span aria-hidden="true" className="text-muted-foreground [&>svg]:size-6">
                {i.mark}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <ul className="m-0 grid list-none gap-x-3 p-0 px-5 pt-6 pb-5 @md:grid-cols-2 @3xl:px-7">
        {quiet.map((i) => (
          <li key={i.name} className="flex items-baseline gap-2 py-1.5">
            <span className="font-medium">{i.name}</span>
            <span className="text-muted-foreground">{i.firm}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
