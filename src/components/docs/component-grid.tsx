"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

import type { ComponentMeta } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

const HOVER_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

export function ComponentGrid({
  items,
  showCta = false,
  layoutId = "makeui-component-list-hover",
}: {
  items: ComponentMeta[];
  showCta?: boolean;
  layoutId?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredSlug, setHoveredSlug] = React.useState<string | null>(null);

  return (
    <div
      onPointerLeave={() => setHoveredSlug(null)}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((item) => {
        const isHovered = hoveredSlug === item.slug;
        return (
          <Link
            key={item.slug}
            href={`/components/${item.slug}`}
            onPointerEnter={() => setHoveredSlug(item.slug)}
            onFocus={() => setHoveredSlug(item.slug)}
            onBlur={() => setHoveredSlug(null)}
            className={cn(
              "group relative flex flex-col justify-between rounded-xl border border-line bg-bg p-4 no-underline outline-none shadow-[var(--shadow-tactile-surface)] transition-colors focus-visible:ring-2 focus-visible:ring-ring/35",
              showCta && "p-5",
            )}
          >
            <AnimatePresence>
              {isHovered ? (
                <motion.span
                  layoutId={layoutId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={prefersReducedMotion ? { duration: 0.06 } : HOVER_SPRING}
                  className="pointer-events-none absolute inset-0 rounded-[11px] bg-[#eeece6]/75 dark:bg-[#232328]/85"
                />
              ) : null}
            </AnimatePresence>

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-fg">
                  {item.name}
                </span>
                <span className="rounded-sm bg-bg/90 px-1.5 py-0.5 font-mono text-[10px] text-muted ring-1 ring-line">
                  {item.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-body">
                {item.summary}
              </p>
            </div>

            {showCta ? (
              <span className="relative z-10 mt-4 inline-flex items-center gap-1 text-xs font-medium text-fg">
                Live demo &amp; code
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            ) : null}
          </Link>
        );
      })}
    </div>
  );
}
