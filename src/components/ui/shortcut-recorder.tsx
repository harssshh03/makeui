"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { settle, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ShortcutRecorderProps {
  /** What the shortcut does. */
  label: string;
  /** Keys in order, such as ["Shift", "K"]. Empty when there is none. */
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Shortcuts already in use, with what they do. */
  taken?: Record<string, string>;
  className?: string;
}

const NAMES: Record<string, string> = { " ": "Space", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Escape: "Esc", Control: "Ctrl", Meta: "⌘" };
const HELD = ["Ctrl", "⌘", "Alt", "Shift"];
const nameOf = (key: string) => NAMES[key] ?? (key.length === 1 ? key.toUpperCase() : key);

/** Press the button, press the keys, and that is it. */
export function ShortcutRecorder({ label, value, onValueChange, taken = {}, className }: ShortcutRecorderProps) {
  const [on, setOn] = React.useState(false);
  const [down, setDown] = React.useState<string[]>([]);
  const [clash, setClash] = React.useState<string | null>(null);
  const keys = on ? down : value;

  const read = (e: React.KeyboardEvent) => {
    if (!on) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") {
      setOn(false);
      return;
    }
    if (e.key === "Backspace" && down.length === 0) {
      onValueChange([]);
      setOn(false);
      return;
    }
    const held = [e.ctrlKey && "Ctrl", e.metaKey && "⌘", e.altKey && "Alt", e.shiftKey && "Shift"].filter((k): k is string => Boolean(k));
    const last = nameOf(e.key);
    if (HELD.includes(last)) return setDown(held);
    const next = [...held, last];
    const other = taken[next.join("+")];
    if (other) {
      setDown(next);
      setClash(other);
      return;
    }
    onValueChange(next);
    setClash(null);
    setOn(false);
  };

  return (
    <div data-slot="shortcut-recorder" className={cn("flex w-full items-center justify-between gap-4 text-sm text-fg", className)}>
      <span className="flex min-w-0 flex-col text-left">
        <span className="font-medium">{label}</span>
        <Swap id={on ? (clash ?? "ask") : "rest"} className="text-[13px]">
          <span className={clash && on ? "text-destructive" : "text-muted-foreground"}>
            {on ? (clash ? `Already used for ${clash.toLowerCase()}` : "Press the keys. Esc to stop") : value.length ? "Press to change" : "Not set"}
          </span>
        </Swap>
      </span>
      <button
        type="button"
        aria-label={`${label}, ${value.join(" ") || "not set"}`}
        aria-pressed={on}
        onClick={() => {
          setOn(true);
          setDown([]);
          setClash(null);
        }}
        onKeyDown={read}
        onKeyUp={() => on && !clash && setDown([])}
        onBlur={() => setOn(false)}
        className={cn(
          "flex h-11 min-w-28 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[14px] border-0 bg-accent px-2 text-fg outline-none transition-colors duration-150 focus-visible:bg-brand/10",
          on && "bg-brand/14 text-brand-text",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {keys.length ? (
            keys.map((key) => (
              <motion.kbd
                key={key}
                layout
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={settle}
                className="grid h-7.5 min-w-7.5 place-items-center rounded-[9px] bg-bg px-2 font-sans text-[13px] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.12)] dark:bg-line-strong"
              >
                {key}
              </motion.kbd>
            ))
          ) : (
            <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={cn("text-[13px]", !on && "text-muted-foreground")}>
              {on ? "Listening" : "Set keys"}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
