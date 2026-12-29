"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { Btn, settle, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AiFeatureLaunchProps {
  title: string;
  text: string;
  /** Picture behind the try-out. */
  image: string;
  /** A small working piece of the feature. People press this before they press anything else. */
  children: React.ReactNode;
  /** Words on the main button. */
  action: string;
  onAction: () => void;
  open: boolean;
  /** Closing folds it into a small pill, so it can be found again. */
  onOpenChange: (open: boolean) => void;
  /** Words on the pill. */
  short?: string;
  className?: string;
}

/** One new thing, ready to try right in the announcement. Close it and it waits as a small pill. */
export function AiFeatureLaunch({
  title,
  text,
  image,
  children,
  action,
  onAction,
  open,
  onOpenChange,
  short = "What’s new",
  className,
}: AiFeatureLaunchProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ ...settle, duration: 0.5, bounce: 0.08 } as const);
  const id = React.useId();

  return (
    <div data-slot="ai-feature-launch" className={cn("grid w-full max-w-sm place-items-center text-left text-sm text-fg", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.section
            key="card"
            layoutId={`${id}-box`}
            aria-label={title}
            transition={spring}
            style={{ borderRadius: 28 }}
            className="relative w-full overflow-hidden bg-bg p-2 shadow-[var(--shadow-tactile-raised)]"
          >
            <div className="relative grid min-h-60 place-items-center overflow-hidden rounded-[22px]">
              <motion.img
                layoutId={`${id}-photo`}
                src={image}
                alt=""
                draggable={false}
                transition={spring}
                className="absolute inset-0 block size-full object-cover"
              />
              <motion.div
                initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ ...spring, delay: reduced ? 0 : 0.12 }}
                className="relative w-full px-6 py-8"
              >
                {children}
              </motion.div>
            </div>
            <motion.div
              layout={reduced ? false : "position"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.1 } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              className="px-4 pt-5 pb-4"
            >
              <h3 className="m-0 text-xl leading-tight font-semibold tracking-[-0.02em] text-balance">{title}</h3>
              <p className="m-0 mt-2 text-[15px] leading-relaxed text-pretty text-body">{text}</p>
              <div className="mt-5 flex items-center gap-1.5">
                <Btn tone="solid" onClick={onAction}>{action}</Btn>
                <Btn tone="quiet" onClick={() => onOpenChange(false)}>Later</Btn>
              </div>
            </motion.div>
            <Btn
              size="icon"
              aria-label="Close"
              onClick={() => onOpenChange(false)}
              className="absolute top-4 right-4 rounded-full bg-black/35 text-white backdrop-blur-md hover:bg-black/55"
            >
              <XIcon weight="bold" className="size-3.5" aria-hidden="true" />
            </Btn>
          </motion.section>
        ) : (
          <motion.button
            key="pill"
            type="button"
            layoutId={`${id}-box`}
            onClick={() => onOpenChange(true)}
            transition={spring}
            style={{ borderRadius: 24 }}
            className="relative flex h-12 cursor-pointer items-center gap-3 overflow-hidden border-0 bg-bg pr-5 pl-1.5 text-fg shadow-[var(--shadow-tactile-raised)] outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            <motion.img
              layoutId={`${id}-photo`}
              src={image}
              alt=""
              draggable={false}
              transition={spring}
              style={{ borderRadius: 18 }}
              className="block size-9 object-cover"
            />
            <motion.span layout={reduced ? false : "position"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium">
              {short}
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
