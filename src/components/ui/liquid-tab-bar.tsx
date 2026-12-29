"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { pop, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface LiquidTab {
  value: string;
  label: string;
  icon: React.ReactNode;
  /** Icon while it is chosen. */
  activeIcon?: React.ReactNode;
}

export interface LiquidTabBarProps {
  tabs: LiquidTab[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  className?: string;
}

/** The drop stretches toward the next tab, then pulls the rest of itself over. */
export function LiquidTabBar({ tabs, value, onValueChange, label, className }: LiquidTabBarProps) {
  const reduced = useReducedMotion();
  const at = Math.max(0, tabs.findIndex((t) => t.value === value));
  const [go, setGo] = React.useState({ at, right: true });
  if (go.at !== at) setGo({ at, right: at > go.at });
  const lead = reduced ? still : ({ type: "spring", duration: 0.32, bounce: 0.1 } as const);
  const trail = reduced ? still : ({ type: "spring", duration: 0.62, bounce: 0.22 } as const);
  const share = 100 / tabs.length;
  return (
    <div role="tablist" aria-label={label} data-slot="liquid-tab-bar" className={cn("relative flex h-17 w-full max-w-84 rounded-full bg-bg px-1.5 text-fg shadow-[var(--shadow-tactile-raised)]", className)}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-1.5 inset-y-1.5">
        <motion.span
          initial={false}
          animate={{ left: `${at * share}%`, right: `${100 - (at + 1) * share}%` }}
          transition={{ left: go.right ? trail : lead, right: go.right ? lead : trail }}
          className="absolute inset-y-0 rounded-full bg-brand/14"
        />
      </span>
      {tabs.map((tab, i) => {
        const on = i === at;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(tab.value)}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
              if (!by) return;
              const next = (i + by + tabs.length) % tabs.length;
              onValueChange(tabs[next]!.value);
              (e.currentTarget.parentElement?.querySelectorAll("[role=tab]")[next] as HTMLElement | undefined)?.focus();
            }}
            className={cn(
              "relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border-0 bg-transparent p-0 text-[11px] font-medium outline-none transition-colors duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:bg-brand/14",
              on ? "text-brand-text" : "text-muted-foreground hover:text-fg",
            )}
          >
            <motion.span initial={false} animate={{ y: on ? -1 : 0, scale: on ? 1.06 : 1 }} transition={reduced ? still : pop} className="grid size-6 place-items-center">
              {on ? (tab.activeIcon ?? tab.icon) : tab.icon}
            </motion.span>
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
