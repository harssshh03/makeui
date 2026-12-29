"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Face, pop, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PresencePerson {
  name: string;
  /** What they are doing here. Leave it out for just looking. */
  typing?: boolean;
  /** Where in the document they are. */
  where?: string;
}

export interface PresenceStackProps {
  people: PresencePerson[];
  /** Faces before the rest becomes a number. */
  max?: number;
  className?: string;
}

/** Faces step in from the right and out to the left. Whoever writes gets three moving dots. */
export function PresenceStack({ people, max = 5, className }: PresenceStackProps) {
  const spring = useSettle();
  const reduced = useReducedMotion();
  const [on, setOn] = React.useState<string | null>(null);
  const shown = people.slice(0, max);
  const more = people.length - shown.length;
  const seen = people.find((p) => p.name === on);
  const writing = people.filter((p) => p.typing).map((p) => p.name.split(" ")[0]);
  const line = seen
    ? `${seen.name}${seen.typing ? " is writing" : seen.where ? `, ${seen.where}` : ""}`
    : writing.length
      ? `${writing.slice(0, 2).join(" and ")} ${writing.length > 1 ? "are" : "is"} writing`
      : `${people.length} ${people.length === 1 ? "person" : "people"} here`;
  return (
    <div data-slot="presence-stack" className={cn("flex flex-col items-center gap-3 text-sm text-fg", className)}>
      <ul onPointerLeave={() => setOn(null)} className="m-0 flex list-none items-center p-0">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((p, i) => (
            <motion.li
              key={p.name}
              layout={reduced ? false : "position"}
              initial={{ opacity: 0, x: reduced ? 0 : 24, scale: 0.6 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduced ? 0 : 14, scale: 0.6 }}
              transition={spring}
              style={{ zIndex: on === p.name ? 20 : i }}
              className="relative -ml-2.5 first:ml-0"
            >
              <button
                type="button"
                aria-label={`${p.name}${p.typing ? ", writing" : ""}`}
                onPointerEnter={() => setOn(p.name)}
                onFocus={() => setOn(p.name)}
                onBlur={() => setOn(null)}
                className="block cursor-default rounded-full border-0 bg-ground p-[3px] outline-none transition-transform duration-200 ease-[cubic-bezier(.2,0,0,1)] hover:-translate-y-1.5 focus-visible:-translate-y-1.5 motion-reduce:transform-none"
              >
                <Face name={p.name} className="size-11 text-sm" />
              </button>
              <AnimatePresence>
                {p.typing ? (
                  <motion.span aria-hidden="true" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={pop} className="pointer-events-none absolute -top-2 -right-1 flex h-5 origin-bottom-left items-center gap-[3px] rounded-full rounded-bl-[4px] bg-brand px-1.5">
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} animate={reduced ? undefined : { y: [0, -2.5, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.13 }} className="size-1 rounded-full bg-white" />
                    ))}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.li>
          ))}
          {more > 0 ? (
            <motion.li key="more" layout={reduced ? false : "position"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-10 -ml-2.5 rounded-full bg-ground p-[3px]">
              <span className="grid size-11 place-items-center rounded-full bg-accent text-[13px] font-medium text-body tabular-nums">+{more}</span>
            </motion.li>
          ) : null}
        </AnimatePresence>
      </ul>
      <p role="status" className="m-0 h-5 text-[13px] text-body">
        <Swap id={line}>{line}</Swap>
      </p>
    </div>
  );
}
