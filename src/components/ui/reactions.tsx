"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";

import { pop, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Reaction {
  emoji: string;
  /** What it means, for screen readers and the label above it. */
  name: string;
  /** Who left it. */
  people: string[];
}

export interface ReactionsProps {
  /** The ones already there. */
  value: Reaction[];
  /** Called with the new list after a press. */
  onValueChange: (value: Reaction[]) => void;
  /** Whose reactions these presses are. */
  me?: string;
  /** Offered behind the plus. */
  choices?: { emoji: string; name: string }[];
  className?: string;
}

const COMMON = [
  { emoji: "👍", name: "Yes" },
  { emoji: "❤️", name: "Love it" },
  { emoji: "😂", name: "Funny" },
  { emoji: "🎉", name: "Well done" },
  { emoji: "👀", name: "Looking" },
  { emoji: "🙏", name: "Thank you" },
];

/** Quick faces under a message. Press one to join in, point at it to see who did. */
export function Reactions({ value, onValueChange, me = "You", choices = COMMON, className }: ReactionsProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : pop;
  const [open, setOpen] = React.useState(false);
  const press = (emoji: string, name: string) => {
    const found = value.find((r) => r.emoji === emoji);
    setOpen(false);
    if (!found) return onValueChange([...value, { emoji, name, people: [me] }]);
    const people = found.people.includes(me) ? found.people.filter((p) => p !== me) : [...found.people, me];
    onValueChange(value.flatMap((r) => (r === found ? (people.length ? [{ ...r, people }] : []) : [r])));
  };

  return (
    <div data-slot="reactions" className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {value.map((r) => {
          const mine = r.people.includes(me);
          return (
            <motion.button
              key={r.emoji}
              type="button"
              layout={!reduced}
              aria-pressed={mine}
              aria-label={`${r.name}, ${r.people.join(", ")}`}
              onClick={() => press(r.emoji, r.name)}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={spring}
              whileTap={reduced ? undefined : { scale: 0.92 }}
              className={cn(
                "group/r relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-[13px] font-medium tabular-nums outline-none transition-colors duration-150 focus-visible:shadow-[var(--focus-ring)]",
                mine ? "bg-brand/14 text-brand" : "bg-accent text-body hover:bg-line-strong",
              )}
            >
              <motion.span key={String(mine)} initial={mine && !reduced ? { scale: 1.6, rotate: -14 } : false} animate={{ scale: 1, rotate: 0 }} transition={spring} className="text-base leading-none">
                {r.emoji}
              </motion.span>
              <Swap id={r.people.length}>{r.people.length}</Swap>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 max-w-52 -translate-x-1/2 translate-y-1 truncate rounded-lg bg-bg px-2.5 py-1 text-xs whitespace-nowrap text-fg opacity-0 shadow-[var(--shadow-tactile-raised)] dark:bg-surface transition-[opacity,translate] duration-150 group-hover/r:translate-y-0 group-hover/r:opacity-100 group-hover/r:delay-300"
              >
                {r.people.join(", ")}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
      <motion.div layout={!reduced} transition={spring} style={{ borderRadius: 16 }} className="flex h-8 items-center overflow-hidden bg-accent">
        <button
          type="button"
          aria-expanded={open}
          aria-label="Add a reaction"
          onClick={() => setOpen(!open)}
          className="grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-body outline-none transition-colors hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
        >
          <PlusIcon weight="bold" aria-hidden="true" className={cn("size-3.5 transition-transform duration-200", open && "rotate-45")} />
        </button>
        {open
          ? choices.map((c, i) => (
              <motion.button
                key={c.emoji}
                type="button"
                aria-label={c.name}
                onClick={() => press(c.emoji, c.name)}
                initial={{ opacity: 0, scale: 0.5, y: reduced ? 0 : 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ ...spring, delay: reduced ? 0 : i * 0.025 }}
                whileHover={reduced ? undefined : { scale: 1.3, y: -2 }}
                className="grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-base leading-none outline-none focus-visible:shadow-[var(--focus-ring)]"
              >
                {c.emoji}
              </motion.button>
            ))
          : null}
      </motion.div>
    </div>
  );
}
