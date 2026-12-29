"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { Choice } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ComparatorProps {
  title: string;
  /** Your name, then the others. */
  names: string[];
  rows: {
    label: string;
    /** One per name: yes, no, or a few words. */
    values: (boolean | string)[];
  }[];
  /** Say where the others are better. People trust that. */
  fair?: React.ReactNode;
  className?: string;
}

/** Your column stays put. On a phone you choose who stands next to it. */
export function Comparator({ title, names, rows, fair, className }: ComparatorProps) {
  const [against, setAgainst] = React.useState(names[1] ?? "");
  const other = names.indexOf(against);
  const cell = (v: boolean | string | undefined, mine: boolean) =>
    typeof v === "string" ? (
      <span className={mine ? "font-medium" : "text-body"}>{v}</span>
    ) : v ? (
      <>
        <CheckIcon weight="bold" className={cn("inline size-4.5", mine ? "text-success" : "text-body")} />
        <span className="sr-only">Yes</span>
      </>
    ) : (
      <>
        <span aria-hidden="true" className="inline-block h-0.5 w-3 rounded-full bg-line-strong align-middle" />
        <span className="sr-only">No</span>
      </>
    );
  return (
    <section data-slot="comparator" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <header className="flex flex-wrap items-end justify-between gap-6 px-5 pt-7 pb-7 @3xl:px-7 @3xl:pt-10">
        <h2 className="m-0 max-w-[14ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <Choice label="Compare with" value={against} onValueChange={setAgainst} options={names.slice(1).map((n) => ({ value: n, label: n }))} className="@xl:hidden" />
      </header>
      <table className="w-full border-separate border-spacing-0 text-center">
        <thead>
          <tr>
            <th className="w-[34%]">
              <span className="sr-only">What</span>
            </th>
            {names.map((n, i) => (
              <th key={n} scope="col" className={cn("h-14 px-2 text-[15px] font-semibold tracking-[-0.01em]", i === 0 ? "rounded-t-[22px] bg-accent" : "text-muted-foreground", i > 0 && i !== other && "hidden @xl:table-cell")}>
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, k) => (
            <tr key={r.label} className="group">
              <th scope="row" className="h-13 rounded-l-2xl px-5 text-left font-normal text-body transition-colors group-hover:text-fg @3xl:px-7">
                {r.label}
              </th>
              {names.map((n, i) => (
                <td key={n} className={cn("px-2", i === 0 && "bg-accent", i === 0 && k === rows.length - 1 && "rounded-b-[22px]", i > 0 && i !== other && "hidden @xl:table-cell")}>
                  {cell(r.values[i], i === 0)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {fair ? <p className="mx-5 mt-6 mb-5 max-w-lg leading-relaxed text-muted-foreground @3xl:mx-7">{fair}</p> : null}
    </section>
  );
}
