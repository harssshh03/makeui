"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { getComponentMeta } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

/** One live piece on a quiet tile. Its height is fixed, so nothing jumps while the piece loads. */
export function LiveTile({ slug, className }: { slug: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "600px 0px" });
  return (
    <div ref={ref} className={cn("group/tile relative flex min-w-0 flex-col rounded-[1.75rem] bg-tray", className)}>
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-5">{near ? <ComponentPreview slug={slug} /> : null}</div>
      <Link
        href={`/components/${slug}`}
        className="flex h-11 shrink-0 items-center gap-1.5 self-start rounded-full px-5 text-[13px] text-muted no-underline outline-none transition-colors hover:text-fg focus-visible:text-fg focus-visible:shadow-none"
      >
        {getComponentMeta(slug)?.name}
        <ArrowRightIcon weight="bold" aria-hidden="true" className="size-3 -translate-x-1 opacity-0 transition-[opacity,translate] duration-200 group-hover/tile:translate-x-0 group-hover/tile:opacity-100 motion-reduce:transition-none" />
      </Link>
    </div>
  );
}

const [TALL, MID, LOW] = ["md:h-[27rem]", "md:h-[21.5rem]", "md:h-48"];

const COLUMNS: [slug: string, height: string][][] = [
  [["calendar", TALL], ["activity-rings", MID], ["slide-to-confirm", LOW]],
  [["elastic-slider", LOW], ["line-chart", TALL], ["reorderable-list", MID]],
  [["signature-pad", MID], ["hold-to-confirm", LOW], ["color-picker", TALL]],
];

/** Nine parts, all running. */
export function PartsWall() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {COLUMNS.map((column, i) => (
        <div key={i} className={cn("min-w-0 flex-col gap-4", ["flex", "hidden md:flex", "hidden lg:flex"][i])}>
          {column.map(([slug, height]) => (
            <LiveTile key={slug} slug={slug} className={cn("max-md:min-h-48", height)} />
          ))}
        </div>
      ))}
    </div>
  );
}
