"use client";

import * as React from "react";
import { motion } from "motion/react";
import { LockSimpleIcon } from "@phosphor-icons/react";

import { Btn, Panel, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface UpgradePromptProps {
  /** What there is a limit on, such as “notebooks”. */
  what: string;
  /** Names of the ones you have. All of them are used. */
  have: string[];
  /** How many the next plan gives you. */
  more: number;
  plan: string;
  price: string;
  onUpgrade?: () => void;
  onLater?: () => void;
  className?: string;
}

/** Shows the full shelf, and how much bigger the next one is before you pay for it. */
export function UpgradePrompt({ what, have, more, plan, price, onUpgrade, onLater, className }: UpgradePromptProps) {
  const spring = useSettle();
  const [look, setLook] = React.useState(false);
  const shown = look ? more : have.length + 1;
  return (
    <Panel data-slot="upgrade-prompt" className={cn("max-w-sm p-6", className)}>
      <motion.ul layout transition={spring} aria-hidden="true" className="m-0 grid h-38 list-none content-center gap-1.5 overflow-hidden rounded-[20px] bg-accent p-4" style={{ gridTemplateColumns: `repeat(${look ? Math.ceil(Math.sqrt(more * 2)) : have.length + 1}, minmax(0, 1fr))` }}>
        {Array.from({ length: shown }, (_, i) => (
          <motion.li
            layout
            key={i}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...spring, delay: look && i > have.length ? (i - have.length) * 0.012 : 0 }}
            className={cn("grid place-items-center overflow-hidden rounded-xl text-center text-xs", look ? "aspect-square" : "h-28", i < have.length ? "bg-bg font-medium shadow-[var(--shadow-tactile-surface)]" : look ? "bg-brand/28" : "bg-line-strong/60 text-muted-foreground")}
          >
            {look ? null : i < have.length ? <span className="w-full truncate px-1.5">{have[i]}</span> : <LockSimpleIcon weight="fill" className="size-5" />}
          </motion.li>
        ))}
      </motion.ul>
      <h3 className="mt-5 mb-0 text-lg leading-snug font-semibold tracking-[-0.02em] text-balance">
        All {have.length} {what} are taken
      </h3>
      <p className="mt-1 mb-5 leading-relaxed text-body">
        With {plan} you get {more}, for {price}. Nothing you made goes away if you stay.
      </p>
      <div className="flex gap-2">
        <Btn tone="solid" onPointerEnter={(e) => e.pointerType === "mouse" && setLook(true)} onPointerLeave={() => setLook(false)} onFocus={() => setLook(true)} onBlur={() => setLook(false)} onClick={onUpgrade} className="h-11 flex-1 rounded-2xl text-sm">
          Get {plan}
        </Btn>
        <Btn tone="quiet" onClick={onLater} className="h-11 rounded-2xl px-4 text-sm">
          Stay as I am
        </Btn>
      </div>
    </Panel>
  );
}
