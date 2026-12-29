"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ExpandableTextProps {
  children: React.ReactNode;
  /** Lines to show while it is closed. */
  lines?: number;
  className?: string;
}

/** The button is only there when something is really hidden. */
export function ExpandableText({ children, lines = 3, className }: ExpandableTextProps) {
  const spring = useSettle();
  const id = React.useId();
  const inner = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [size, setSize] = React.useState<{ all: number; few: number } | null>(null);
  React.useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => setSize({ all: el.scrollHeight, few: Math.round(Number.parseFloat(getComputedStyle(el).lineHeight) * lines) });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [lines]);
  const long = size !== null && size.all > size.few + 4;
  return (
    <div data-slot="expandable-text" className={cn("w-full text-[15px] leading-relaxed text-body", className)}>
      <motion.div
        id={id}
        initial={false}
        animate={{ height: size ? (open || !long ? size.all : size.few) : "auto" }}
        transition={spring}
        className="overflow-hidden"
        style={{ maskImage: long && !open ? "linear-gradient(black 40%, transparent)" : undefined }}
      >
        <div ref={inner} className="text-pretty">
          {children}
        </div>
      </motion.div>
      {long ? (
        <Btn tone="quiet" size="sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-1.5 -ml-2.5 text-fg">
          {open ? "Show less" : "Read on"}
          <CaretDownIcon weight="bold" className={cn("size-3 transition-transform duration-200", open && "rotate-180")} />
        </Btn>
      ) : null}
    </div>
  );
}
