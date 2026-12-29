"use client";

import { XIcon } from "@phosphor-icons/react";

import { Btn, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TrialBannerProps {
  /** Days that are left. */
  left: number;
  /** Days in the whole trial. */
  days?: number;
  onKeep?: () => void;
  /** Leave it out and the banner cannot be sent away. */
  onDismiss?: () => void;
  className?: string;
}

/** A row of days, the ones that are gone in grey. It only gets warmer near the end. */
export function TrialBanner({ left, days = 14, onKeep, onDismiss, className }: TrialBannerProps) {
  const soon = left <= 3;
  return (
    <div data-slot="trial-banner" className={cn("@container w-full max-w-xl", className)}>
      <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] py-2.5 pr-2.5 pl-4.5 text-sm text-fg shadow-[var(--shadow-tactile-surface)] transition-colors duration-300", soon ? "bg-[color-mix(in_srgb,var(--chart-2)_14%,var(--bg))]" : "bg-bg")}>
        <p className="m-0 min-w-0 flex-1 whitespace-nowrap">
          <Swap id={left}>
            <b className="font-semibold tabular-nums">{left > 1 ? `${left} days left` : left === 1 ? "Last day today" : "Your trial is over"}</b>
          </Swap>
          <span className="text-body @max-md:hidden"> {left ? "to look around" : "and your notes are safe"}</span>
        </p>
        <span aria-hidden="true" className="flex items-center gap-[3px] @max-sm:order-3 @max-sm:w-full">
          {Array.from({ length: days }, (_, i) => {
            const gone = i < days - left;
            const today = i === days - left;
            return <span key={i} className={cn("rounded-full transition-[height,background-color] duration-300 @max-sm:flex-1 @sm:w-[5px]", gone ? "h-2 bg-line-strong" : soon ? "bg-chart-2" : "bg-brand", !gone && (today ? "h-5" : "h-3.5"))} />;
          })}
        </span>
        <span className="flex items-center gap-1">
          <Btn tone="solid" onClick={onKeep}>
            Keep it
          </Btn>
          {onDismiss ? (
            <Btn size="icon" tone="quiet" aria-label="Not now" onClick={onDismiss} className="size-9">
              <XIcon weight="bold" className="size-3.5" />
            </Btn>
          ) : null}
        </span>
      </div>
    </div>
  );
}
