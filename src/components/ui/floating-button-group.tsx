"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";

import { pop, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FloatingAction {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface FloatingButtonGroupProps {
  /** Nearest to the button first. */
  actions: FloatingAction[];
  /** Called with the id that was pressed. */
  onPress: (id: string) => void;
  /** Name of the round button. */
  label?: string;
  defaultOpen?: boolean;
  className?: string;
}

/** A round button for the corner of the screen. It opens into a few actions, each with its name. */
export function FloatingButtonGroup({ actions, onPress, label = "Create", defaultOpen = false, className }: FloatingButtonGroupProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div
      data-slot="floating-button-group"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className={cn("relative inline-flex flex-col items-end gap-2.5 text-sm", className)}
    >
      <ul className="absolute right-1 bottom-full m-0 flex list-none flex-col-reverse items-end gap-2 p-0 pb-3">
        <AnimatePresence>
          {open
            ? actions.map((a, i) => (
                <motion.li
                  key={a.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 + i * 10, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.8, transition: { duration: 0.14, delay: (actions.length - 1 - i) * 0.02 } }}
                  transition={reduced ? still : { ...pop, delay: i * 0.035 }}
                  className="origin-bottom-right"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onPress(a.id);
                    }}
                    className="group/act flex cursor-pointer items-center gap-3 rounded-full border-0 bg-transparent p-0 font-medium text-fg outline-none"
                  >
                    <span className="rounded-full bg-bg px-3.5 py-1.5 whitespace-nowrap shadow-[var(--shadow-tactile-surface)]">{a.label}</span>
                    <span className="grid size-12 place-items-center rounded-full bg-bg shadow-[var(--shadow-tactile-raised)] transition-[background-color,scale] group-hover/act:bg-accent group-active/act:scale-95 group-focus-visible/act:shadow-[var(--focus-ring)] [&_svg]:size-5">
                      {a.icon}
                    </span>
                  </button>
                </motion.li>
              ))
            : null}
        </AnimatePresence>
      </ul>
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close" : label}
        onClick={() => setOpen(!open)}
        className="grid size-14 cursor-pointer place-items-center rounded-full border-0 bg-fg text-bg shadow-[var(--shadow-tactile-raised)] outline-none transition-[scale] duration-150 active:scale-92 focus-visible:shadow-[var(--focus-ring)] motion-reduce:active:scale-100"
      >
        <PlusIcon weight="bold" aria-hidden="true" className={cn("size-6 transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none", open && "rotate-135")} />
      </button>
    </div>
  );
}
