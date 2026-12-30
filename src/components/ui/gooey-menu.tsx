"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface GooeyMenuItem {
  label: string;
  icon: React.ReactNode;
  onSelect?: () => void;
}

export interface GooeyMenuProps {
  items: GooeyMenuItem[];
  label: string;
  /** Pixels between the middles of two buttons. */
  reach?: number;
  defaultOpen?: boolean;
  className?: string;
}

/** The drops share one shadow layer that melts, while the icons above stay sharp. */
export function GooeyMenu({ items, label, reach = 64, defaultOpen = false, className }: GooeyMenuProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(defaultOpen);
  const spring = (i: number) => (reduced ? still : ({ type: "spring", duration: 0.65, bounce: 0.3, delay: open ? i * 0.04 : (items.length - i) * 0.02 } as const));
  // Centred when open, so the row never leaves its place.
  const middle = (items.length * reach) / 2;
  const base = open ? -middle : 0;
  const drop = "absolute top-1/2 left-1/2 -mt-7 -ml-7 size-14 rounded-full";
  return (
    <div data-slot="gooey-menu" onKeyDown={(e) => e.key === "Escape" && setOpen(false)} className={cn("relative h-24", className)} style={{ width: items.length * reach + 72 }}>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={id} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
          {/* One edge and one shadow for the whole shape, also while it melts. */}
          <feMorphology in="goo" operator="dilate" radius="1" result="wide" />
          <feColorMatrix in="wide" values="0 0 0 0 0.09  0 0 0 0 0.09  0 0 0 0 0.13  0 0 0 0.13 0" result="edge" />
          <feDropShadow in="goo" dy="4" stdDeviation="5" floodColor="#181820" floodOpacity="0.2" result="cast" />
          <feMerge>
            <feMergeNode in="cast" />
            <feMergeNode in="edge" />
            <feMergeNode in="goo" />
          </feMerge>
        </filter>
      </svg>
      <div aria-hidden="true" className="absolute inset-0" style={{ filter: reduced ? undefined : `url(#${CSS_ID(id)})` }}>
        {items.map((item, i) => (
          <motion.span key={item.label} initial={false} animate={{ x: open ? base + (i + 1) * reach : 0, scale: open ? 0.88 : 0.6 }} transition={spring(i)} className={cn(drop, "bg-key")} />
        ))}
        <motion.span initial={false} animate={{ x: base }} transition={spring(0)} className={cn(drop, "bg-key")} />
      </div>
      {items.map((item, i) => (
        <motion.button
          key={item.label}
          type="button"
          aria-label={item.label}
          title={item.label}
          tabIndex={open ? 0 : -1}
          inert={!open}
          initial={false}
          animate={{ x: open ? base + (i + 1) * reach : 0, opacity: open ? 1 : 0, scale: open ? 1 : 0.4 }}
          transition={spring(i)}
          whileTap={{ scale: 0.88 }}
          onClick={() => {
            item.onSelect?.();
            setOpen(false);
          }}
          className={cn(drop, "grid cursor-pointer place-items-center border-0 bg-transparent p-0 text-key-fg outline-none focus-visible:bg-black/20")}
        >
          {item.icon}
        </motion.button>
      ))}
      <motion.button
        type="button"
        aria-label={label}
        aria-expanded={open}
        initial={false}
        animate={{ x: base, rotate: open ? 45 : 0 }}
        transition={spring(0)}
        onClick={() => setOpen(!open)}
        className={cn(drop, "grid cursor-pointer place-items-center border-0 bg-transparent p-0 text-key-fg outline-none focus-visible:bg-black/20")}
      >
        <PlusIcon weight="bold" className="size-5.5" />
      </motion.button>
    </div>
  );
}

const CSS_ID = (id: string) => id.replace(/[^\w-]/g, (c) => `\\${c}`);
