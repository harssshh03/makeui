"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ActionMorphProps {
  /** Words on the button. */
  label: string;
  icon?: React.ReactNode;
  /** What the button turns into. Call close when it is finished. */
  children: (close: () => void) => React.ReactNode;
  /** Width of the open form in pixels. */
  width?: number;
  className?: string;
}

/** The button is the form. Press it and it opens up right there. */
export function ActionMorph({ label, icon, children, width = 320, className }: ActionMorphProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.45, bounce: 0.12 } as const);
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const [back, setBack] = React.useState(false);
  const close = () => {
    setOpen(false);
    setBack(true);
  };

  React.useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>("input, textarea, button")?.focus();
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  return (
    <div ref={root} data-slot="action-morph" onKeyDown={(e) => open && e.key === "Escape" && close()} className={cn("relative grid place-items-center text-sm", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.div
            key="form"
            layoutId={id}
            role="dialog"
            aria-label={label}
            transition={spring}
            style={{ width, maxWidth: "100%", borderRadius: 24 }}
            className="overflow-hidden bg-bg p-4 text-left text-fg shadow-[var(--shadow-tactile-raised)]"
          >
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.06 } }}>
              {children(close)}
            </motion.div>
          </motion.div>
        ) : (
          <motion.button
            key="button"
            type="button"
            autoFocus={back}
            layoutId={id}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            transition={spring}
            style={{ borderRadius: 22 }}
            className="flex h-11 cursor-pointer items-center gap-2 overflow-hidden border-0 tactile bg-key text-key-fg px-5 font-medium whitespace-nowrap outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            <motion.span layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.05 } }} className="flex items-center gap-2">
              {icon}
              {label}
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
