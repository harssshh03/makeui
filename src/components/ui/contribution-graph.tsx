"use client";

import * as React from "react";
import { ActivityCalendar } from "react-activity-calendar";
import type { Contribution } from "@/lib/github";
import { cn } from "@/lib/utils";

const theme = {
  light: ["#f0eded", "#ffc9c9", "#ff8585", "#e54848", "#b91c1c"],
  dark: ["#161616", "#581818", "#922626", "#d93636", "#ff5555"],
};

export interface ContributionGraphProps {
  /** Array of daily contribution entries (`{ date, count, level }`). */
  data: Contribution[] | null;
  /** Optional message when `data` is missing or empty. */
  emptyMessage?: string;
  /** Show loading skeleton instead of the graph. */
  loading?: boolean;
  className?: string;
}

export function ContributionGraphSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading contribution graph"
      className={cn(
        "w-full max-w-full overflow-x-auto overflow-y-hidden",
        className,
      )}
    >
      <div className="min-w-[530px] space-y-2 py-1">
        <div className="flex justify-between gap-2 px-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-2.5 w-6 animate-pulse rounded-sm bg-surface"
            />
          ))}
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
          {Array.from({ length: 53 * 7 }).map((_, i) => (
            <div
              key={i}
              className="size-[7px] animate-pulse rounded-[2px] bg-[#f0eded] dark:bg-[#161616]"
            />
          ))}
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="h-2.5 w-40 animate-pulse rounded-sm bg-surface" />
          <div className="h-2.5 w-24 animate-pulse rounded-sm bg-surface" />
        </div>
      </div>
    </div>
  );
}

export function ContributionGraph({
  data,
  emptyMessage = "No contribution data available right now.",
  loading = false,
  className,
}: ContributionGraphProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Start scrolled to the latest week on narrow screens
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [data, loading]);

  if (loading) {
    return <ContributionGraphSkeleton className={className} />;
  }

  if (!data || data.length === 0) {
    return (
      <div
        className={cn(
          "flex min-h-[116px] w-full items-center justify-center rounded-xl border border-dashed border-line bg-surface/40 px-4 py-6 text-center text-xs text-muted",
          className,
        )}
      >
        {emptyMessage}
      </div>
    );
  }

  const total = data.reduce((sum, day) => sum + day.count, 0);
  const shared = {
    data,
    theme,
    showWeekdayLabels: false,
    blockSize: 7,
    blockMargin: 3,
    fontSize: 10,
    labels: { totalCount: `${total} contributions in the last year` },
  };

  // Render one per scheme, because react-activity-calendar doesn't re-colour on colorScheme change
  return (
    <div
      ref={scrollRef}
      className={cn(
        "w-full max-w-full overflow-x-auto overflow-y-hidden pb-1",
        className,
      )}
    >
      <div className="min-w-max dark:hidden">
        <ActivityCalendar {...shared} colorScheme="light" />
      </div>
      <div className="hidden min-w-max dark:block">
        <ActivityCalendar {...shared} colorScheme="dark" />
      </div>
    </div>
  );
}
