"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface BentoProps {
  title: string;
  boxes: {
    title: string;
    text: string;
    /** The feature itself, small and working. The box around it is `group/box`, so it can answer when you point anywhere at the box. */
    show: React.ReactNode;
    /** Two columns wide. */
    wide?: boolean;
    /** Let the show touch the edges, for pictures. */
    bleed?: boolean;
  }[];
  className?: string;
}

/** The boxes hold real things to press, not pictures of them. */
export function Bento({ title, boxes, className }: BentoProps) {
  return (
    <section data-slot="bento" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <h2 className="m-0 max-w-[16ch] px-5 pt-7 pb-8 text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:px-7 @3xl:pt-10 @3xl:text-4xl">{title}</h2>
      <ul className="m-0 grid list-none gap-3 p-0 @xl:grid-cols-3">
        {boxes.map((b) => (
          <li key={b.title} className={cn("group/box flex min-w-0 flex-col overflow-hidden rounded-[22px] bg-accent", b.wide && "@xl:col-span-2")}>
            <div className={cn("grid h-44 place-items-center overflow-hidden", !b.bleed && "p-5")}>{b.show}</div>
            <div className="p-5 pt-3">
              <h3 className="m-0 text-[15px] font-semibold tracking-[-0.01em]">{b.title}</h3>
              <p className="mt-0.5 mb-0 leading-relaxed text-pretty text-body">{b.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
