"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "motion/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { getComponentMeta } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

/** One live piece on a quiet tile. Its height is fixed, so nothing jumps while the piece loads. */
export function LiveTile({ slug, className }: { slug: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "600px 0px" });
  return (
    <div ref={ref} className={cn("arrive relative flex min-w-0 flex-col rounded-3xl bg-tray", className)}>
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-5">{near ? <ComponentPreview slug={slug} /> : null}</div>
      <Link
        href={`/components/${slug}`}
        className="group flex h-11 shrink-0 items-center gap-1.5 self-start rounded-full px-5 text-[13px] text-muted no-underline outline-none transition-colors hover:text-fg focus-visible:text-fg focus-visible:shadow-none"
      >
        {getComponentMeta(slug)?.name}
        <ArrowRoll className="size-3" />
      </Link>
    </div>
  );
}

/* All of these fit the same tile, so the rows stay even. */
const WALL = ["keycap-keyboard", "reorderable-list", "activity-rings", "signature-pad", "gooey-menu", "gauge"];

/** Six parts, all running. */
export function PartsWall() {
  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {WALL.map((slug) => (
        <LiveTile key={slug} slug={slug} className="min-h-56 md:h-[22.5rem]" />
      ))}
    </div>
  );
}
