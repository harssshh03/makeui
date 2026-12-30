"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CaretDoubleLeftIcon, CaretDoubleRightIcon, CaretLeftIcon, CaretRightIcon, DotsThreeIcon } from "@phosphor-icons/react";

import { Btn, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  /** Page you are on, from 1. */
  page: number;
  /** How many pages there are. */
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/** Seven slots that never change width, so the arrows stay under your finger. */
export function Pagination({ page, total, onPageChange, className }: PaginationProps) {
  const id = React.useId();
  const spring = useSettle();
  const go = (to: number) => onPageChange(Math.min(total, Math.max(1, to)));
  const slots: (number | string)[] =
    total <= 7
      ? Array.from({ length: total }, (_, i) => i + 1)
      : page < 5
        ? [1, 2, 3, 4, 5, "after", total]
        : page > total - 4
          ? [1, "before", total - 4, total - 3, total - 2, total - 1, total]
          : [1, "before", page - 1, page, page + 1, "after", total];
  return (
    <nav aria-label="Pages" data-slot="pagination" className={cn("flex items-center gap-0.5 text-sm text-fg tabular-nums", className)}>
      <Btn size="icon" tone="quiet" aria-label="Page before" disabled={page <= 1} onClick={() => go(page - 1)} className="size-9">
        <CaretLeftIcon weight="bold" className="size-4" />
      </Btn>
      {slots.map((slot, i) =>
        typeof slot === "string" ? (
          <button
            key={slot}
            type="button"
            aria-label={slot === "after" ? "Five pages on" : "Five pages back"}
            onClick={() => go(page + (slot === "after" ? 5 : -5))}
            className="group grid size-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent p-0 text-muted-foreground outline-none hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
          >
            <DotsThreeIcon weight="bold" className="size-5 group-hover:hidden" />
            {slot === "after" ? <CaretDoubleRightIcon weight="bold" className="hidden size-3.5 group-hover:block" /> : <CaretDoubleLeftIcon weight="bold" className="hidden size-3.5 group-hover:block" />}
          </button>
        ) : (
          <button
            key={i}
            type="button"
            aria-label={`Page ${slot}`}
            aria-current={slot === page ? "page" : undefined}
            onClick={() => go(slot)}
            className={cn(
              "relative isolate grid size-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent p-0 font-medium outline-none transition-colors duration-150 focus-visible:shadow-[var(--focus-ring)]",
              slot === page ? "text-key-fg" : "text-body hover:text-fg",
            )}
          >
            {slot === page ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-xl tactile bg-key" /> : null}
            <Swap id={slot}>{slot}</Swap>
          </button>
        ),
      )}
      <Btn size="icon" tone="quiet" aria-label="Page after" disabled={page >= total} onClick={() => go(page + 1)} className="size-9">
        <CaretRightIcon weight="bold" className="size-4" />
      </Btn>
    </nav>
  );
}
