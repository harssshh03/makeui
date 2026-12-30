"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "motion/react";

import { ShelfIcon } from "@/components/brand/shelf-icons";
import { Thumbnail } from "@/components/docs/component-grid";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { itemsOf, LIBRARY, type LibraryKind } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

/** Three real pieces of each shelf: on the left, on the right, and in front. */
const PIECES: Record<LibraryKind, [string, string, string]> = {
  component: ["calendar", "date-reel", "activity-rings"],
  block: ["integrations", "comparator", "pricing"],
  screen: ["product-listing", "month-calendar", "kanban-board"],
  ai: ["agent-plan", "context-window", "agent-approvals"],
};

/** At rest they lie in a pile. Point at the card and they open like a hand of cards. On a phone they open when you get there. */
const PLACES = [
  "z-1 -translate-x-[8%] -rotate-3 scale-92 group-hover:-translate-x-[47%] group-hover:translate-y-[4%] group-hover:-rotate-8 pointer-coarse:group-data-seen:-translate-x-[40%] pointer-coarse:group-data-seen:translate-y-[4%] pointer-coarse:group-data-seen:-rotate-8",
  "z-2 translate-x-[8%] rotate-3 scale-92 group-hover:translate-x-[47%] group-hover:translate-y-[4%] group-hover:rotate-8 pointer-coarse:group-data-seen:translate-x-[40%] pointer-coarse:group-data-seen:translate-y-[4%] pointer-coarse:group-data-seen:rotate-8",
  "z-3 group-hover:-translate-y-[3%] pointer-coarse:group-data-seen:-translate-y-[3%]",
];

function Shelf({ kind, label, href, text }: (typeof LIBRARY)[number]) {
  const box = React.useRef<HTMLLIElement>(null);
  const seen = useInView(box, { once: true, amount: 0.8 });
  const page = kind === "block" || kind === "screen";
  return (
    <li ref={box} data-seen={seen || undefined} className="group group/shelf arrive relative rounded-[28px] has-[a:focus-visible]:shadow-[var(--focus-ring)]">
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-[28px] bg-tray max-sm:aspect-[5/4]">
        {PIECES[kind].map((slug, i) => (
          <div
            key={slug}
            className={cn(
              "col-start-1 row-start-1 transition-[translate,rotate,scale] duration-550 ease-[cubic-bezier(.3,1.35,.45,1)] motion-reduce:transition-none",
              kind === "block" ? "h-[58%] w-[62%] max-sm:h-[72%]" : page ? "h-[72%] w-[62%]" : "h-[82%] w-[56%] max-sm:w-[72%]",
              PLACES[i],
            )}
          >
            <Thumbnail slug={slug} inset={0} className={cn("h-full max-sm:h-full", page ? "rounded-[18px] bg-ground shadow-[0_0_0_1px_var(--line),0_16px_32px_-12px_rgb(24_24_32/.22)]" : "overflow-visible bg-transparent")} />
          </div>
        ))}
      </div>
      <div className="flex items-start justify-between gap-4 px-2 pt-4">
        <div>
          <h3 className="m-0 flex items-center gap-2.5 text-lg font-medium tracking-[-0.015em] text-fg">
            <ShelfIcon kind={kind} className="text-muted transition-colors duration-150 group-hover:text-brand" />
            {/* The link covers the card from inside its name. */}
            <Link href={href} className="text-fg no-underline outline-none after:absolute after:inset-0 after:z-10 focus-visible:shadow-none">
              {label}
            </Link>
          </h3>
          <p className="mt-1 mb-0 text-[15px] text-body">{text}</p>
        </div>
        <span className="flex shrink-0 items-center gap-2 pt-1 text-sm text-body tabular-nums">
          {itemsOf(kind).length} pieces
          <ArrowRoll />
        </span>
      </div>
    </li>
  );
}

/** The four shelves of the library. */
export function ShelfCards() {
  return (
    <ul className="m-0 grid list-none gap-x-5 gap-y-10 p-0 sm:grid-cols-2">
      {LIBRARY.map((shelf) => (
        <Shelf key={shelf.kind} {...shelf} />
      ))}
    </ul>
  );
}
