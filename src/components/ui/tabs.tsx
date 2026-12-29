"use client";

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { motion, useReducedMotion } from "motion/react";

import { settle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TabItem {
  value: string;
  label: string;
  /** Small number next to the name. */
  count?: number;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  className?: string;
}

/** The marker measures the tab under it, and the views slide the way you went. */
export function Tabs({ tabs, value, onValueChange, label, className }: TabsProps) {
  const reduced = useReducedMotion();
  const at = tabs.findIndex((t) => t.value === value);
  const [go, setGo] = React.useState({ at, way: 1 });
  if (go.at !== at) setGo({ at, way: at > go.at ? 1 : -1 });
  return (
    <BaseTabs.Root data-slot="tabs" value={value} onValueChange={(next) => onValueChange(String(next))} className={cn("w-full text-left text-sm text-fg", className)}>
      <BaseTabs.List aria-label={label} className="relative flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((tab) => (
          <BaseTabs.Tab
            key={tab.value}
            value={tab.value}
            className="relative z-10 flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-transparent px-3.5 font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-150 hover:text-fg focus-visible:bg-brand/14 data-active:text-fg"
          >
            {tab.label}
            {tab.count === undefined ? null : <span className="text-xs font-normal text-muted-foreground tabular-nums">{tab.count}</span>}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator className="absolute left-0 z-0 h-10 w-[var(--active-tab-width)] translate-x-[var(--active-tab-left)] rounded-xl bg-accent transition-[translate,width] duration-250 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none" />
      </BaseTabs.List>
      <div className="relative mt-3 overflow-hidden">
        {tabs.map((tab) => (
          <BaseTabs.Panel key={tab.value} value={tab.value} className="outline-none focus-visible:bg-brand/14">
            <motion.div initial={reduced ? false : { opacity: 0, x: go.way * 14 }} animate={{ opacity: 1, x: 0 }} transition={settle}>
              {tab.content}
            </motion.div>
          </BaseTabs.Panel>
        ))}
      </div>
    </BaseTabs.Root>
  );
}
