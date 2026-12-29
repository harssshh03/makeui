"use client";

import * as React from "react";
import { motion } from "motion/react";

import { hue } from "@/components/ui/chart-kit";
import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SplitBarProps {
  /** Up to four parts, the biggest first. */
  parts: { label: string; value: number }[];
  /** What the whole bar is. */
  title: string;
  format?: (value: number) => string;
  className?: string;
}

/** Point at a part and it takes more room, so even the small ones can be read. */
export function SplitBar({ parts, title, format = String, className }: SplitBarProps) {
  const spring = useSettle();
  const [over, setOver] = React.useState<number | null>(null);
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  const grow = (i: number, v: number) => (over === null ? v / total : over === i ? Math.max(0.38, v / total) : (v / (total - (parts[over]?.value ?? 0))) * (1 - Math.max(0.38, (parts[over]?.value ?? 0) / total)));
  return (
    <figure data-slot="split-bar" className={cn("m-0 w-full text-sm text-fg", className)}>
      <figcaption className="mb-3 flex items-baseline justify-between">
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground tabular-nums">{format(total)}</span>
      </figcaption>
      <ul className="m-0 flex h-13 list-none gap-0.5 p-0" onPointerLeave={() => setOver(null)}>
        {parts.map((p, i) => (
          <motion.li
            key={p.label}
            initial={false}
            animate={{ flexGrow: grow(i, p.value) * 100 }}
            transition={spring}
            style={{ background: hue(i), flexBasis: 0 }}
            className="min-w-1 overflow-hidden first:rounded-l-2xl last:rounded-r-2xl"
          >
            <button
              type="button"
              aria-label={`${p.label}, ${format(p.value)}, ${Math.round((p.value / total) * 100)} percent`}
              onPointerEnter={() => setOver(i)}
              onFocus={() => setOver(i)}
              onBlur={() => setOver(null)}
              className="flex size-full cursor-default items-center border-0 bg-transparent px-3.5 text-left text-[13px] font-medium whitespace-nowrap text-white outline-none"
            >
              <motion.span initial={false} animate={{ opacity: over === i ? 1 : 0 }} transition={{ duration: 0.15 }}>
                {format(p.value)} · {Math.round((p.value / total) * 100)}%
              </motion.span>
            </button>
          </motion.li>
        ))}
      </ul>
      <ul aria-hidden="true" className="m-0 mt-3.5 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
        {parts.map((p, i) => (
          <li key={p.label} onPointerEnter={() => setOver(i)} onPointerLeave={() => setOver(null)} className={cn("flex items-center gap-2 transition-opacity", over !== null && over !== i && "opacity-45")}>
            <span className="size-2.5 rounded-[3px]" style={{ background: hue(i) }} />
            {p.label}
          </li>
        ))}
      </ul>
    </figure>
  );
}
