"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { cn } from "@/lib/utils";

const SCREENS = [
  { slug: "inbox-triage", name: "Mail" },
  { slug: "week-calendar", name: "Week" },
  { slug: "kanban-board", name: "Board" },
  { slug: "metrics-dashboard", name: "Numbers" },
  { slug: "market-terminal", name: "Market" },
  { slug: "support-conversation", name: "Support" },
];

/** One whole screen at full size. Everything on it works. */
export function ScreenStage() {
  const id = React.useId();
  const reduced = useReducedMotion();
  const stage = React.useRef<HTMLDivElement>(null);
  const near = useInView(stage, { once: true, margin: "600px 0px" });
  const [on, setOn] = React.useState(0);
  const { slug, name } = SCREENS[on]!;
  return (
    <div>
      <div role="tablist" aria-label="Screens" className="-mx-4 mb-6 flex overflow-x-auto px-4 [scrollbar-width:none] sm:justify-center">
        {SCREENS.map((screen, i) => (
          <button
            key={screen.slug}
            type="button"
            role="tab"
            id={`${id}-${i}`}
            aria-selected={i === on}
            aria-controls={`${id}-stage`}
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
            onKeyDown={(e) => {
              const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
              if (!by) return;
              const next = (i + by + SCREENS.length) % SCREENS.length;
              setOn(next);
              (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
            }}
            className={cn(
              "relative isolate h-10 shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-4.5 text-[15px] font-medium outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
              i === on ? "text-bg" : "text-muted hover:text-fg",
            )}
          >
            {i === on ? <motion.span layoutId={`${id}-on`} transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.4, bounce: 0.12 }} className="absolute inset-0 -z-10 rounded-full bg-fg" /> : null}
            {screen.name}
          </button>
        ))}
      </div>
      <div ref={stage} id={`${id}-stage`} role="tabpanel" aria-labelledby={`${id}-${on}`} className="h-[40rem] rounded-[2rem] bg-tray p-2 sm:h-[48rem] sm:p-3">
        <div className="relative h-full overflow-hidden rounded-[1.5rem] bg-ground">
          <AnimatePresence initial={false} mode="popLayout">
            {near ? (
              <motion.div
                key={slug}
                initial={{ opacity: 0, scale: reduced ? 1 : 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
                className="h-full w-full"
              >
                <ComponentPreview slug={slug} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-4 mb-0 text-center">
        <Link href={`/components/${slug}`} className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-body no-underline outline-none transition-colors hover:text-fg focus-visible:shadow-[var(--focus-ring)]">
          Take “{name}” with you
          <ArrowRightIcon weight="bold" aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </p>
    </div>
  );
}
