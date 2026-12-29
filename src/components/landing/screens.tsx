"use client";

import * as React from "react";
import Link from "next/link";
import { play } from "cuelume";
import { motion, useInView, useReducedMotion } from "motion/react";

import { ComponentPreview } from "@/components/docs/component-preview";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { useWidth } from "@/components/ui/chart-kit";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";

const SCREENS = [
  { slug: "week-calendar", name: "Calendar" },
  { slug: "inbox-triage", name: "Inbox" },
  { slug: "kanban-board", name: "Board" },
  { slug: "metrics-dashboard", name: "Dashboard" },
  { slug: "market-terminal", name: "Trading" },
  { slug: "support-conversation", name: "Support" },
];
/** Fetches the other screens while you look at the first one, so none of them opens empty. */
const fetchAll = () =>
  Promise.all([
    import("@/components/demos/week-calendar"),
    import("@/components/demos/inbox-triage"),
    import("@/components/demos/kanban-board"),
    import("@/components/demos/metrics-dashboard"),
    import("@/components/demos/market-terminal"),
    import("@/components/demos/support-conversation"),
  ]);
/** The size a screen is laid out in before it is scaled, on a big display and on a phone. */
const WIDE = { room: 1216, tall: 740 };
const PHONE = { room: 390, tall: 700 };

/** Whole screens you can use right here. The next one opens over the last, from the word you pressed. */
export function Screens() {
  const reduced = useReducedMotion();
  const [stage, width] = useWidth<HTMLDivElement>(1100);
  const near = useInView(stage, { once: true, margin: "800px 0px" });
  React.useEffect(() => {
    if (near) void fetchAll().catch(() => {});
  }, [near]);
  /** The screen in use, and the one below it that it opened over. */
  const [[on, before], setPair] = React.useState<[number, number | null]>([0, null]);
  const [from, setFrom] = React.useState(0);
  const phone = usePhone();
  const { room, tall } = phone ? PHONE : WIDE;
  const scale = width / room;

  const pick = (i: number, tab: HTMLElement) => {
    if (i === on) return;
    play("tap");
    const box = stage.current?.getBoundingClientRect();
    const own = tab.getBoundingClientRect();
    setFrom(box ? own.left + own.width / 2 - box.left : 0);
    setPair([i, on]);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <div role="group" aria-label="Screens" className="-mx-4 flex gap-0.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {SCREENS.map((screen, i) => (
            <button
              key={screen.slug}
              type="button"
              aria-pressed={i === on}
              onClick={(e) => pick(i, e.currentTarget)}
              className={cn("relative isolate h-9 shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-4 text-sm font-medium outline-none transition-[color,scale] active:scale-95", i === on ? "text-bg" : "text-muted hover:text-fg")}
            >
              {i === on ? <motion.span layoutId="screen-pick" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }} className="absolute inset-0 -z-10 rounded-full bg-fg" /> : null}
              {screen.name}
            </button>
          ))}
        </div>
        <Link href={`/components/${SCREENS[on]!.slug}`} className="group inline-flex h-9 shrink-0 items-center gap-2 text-sm font-medium text-fg no-underline outline-none max-sm:hidden">
          Get this screen
          <ArrowRoll />
        </Link>
      </div>
      <div ref={stage} style={{ height: Math.round(tall * scale) }} className="relative overflow-hidden rounded-[clamp(1rem,2vw,1.75rem)] bg-tray">
        {near && width
          ? [before, on].map((i) =>
              i === null ? null : (
                <motion.div
                  key={SCREENS[i]!.slug}
                  inert={i !== on}
                  initial={reduced || before === null ? false : { clipPath: `circle(0px at ${from}px 0px)` }}
                  animate={{ clipPath: `circle(${Math.ceil(Math.hypot(width, tall * scale))}px at ${from}px 0px)` }}
                  transition={{ duration: 0.85, ease: [0.5, 0, 0.1, 1] }}
                  onAnimationComplete={() => i === on && setPair(([a, b]) => (a === i && b !== null ? [a, null] : [a, b]))}
                  className={cn("absolute inset-0 overflow-hidden bg-tray", i === on ? "z-1" : "z-0")}
                >
                  <div style={{ width: room, height: tall, scale }} className="origin-top-left overflow-hidden p-2 sm:p-5">
                    <ComponentPreview slug={SCREENS[i]!.slug} />
                  </div>
                </motion.div>
              ),
            )
          : null}
      </div>
    </div>
  );
}
