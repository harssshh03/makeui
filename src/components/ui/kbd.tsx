"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface KbdProps {
  /** Keys joined by a plus, such as “mod+shift+K”. “mod” is Command on a Mac and Ctrl elsewhere. */
  keys: string;
  /** Sink when the real keys go down. */
  live?: boolean;
  className?: string;
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const never = () => () => {};
const SIGNS: Record<string, [mac: string, other: string, said: string]> = {
  mod: ["⌘", "Ctrl", "Command or Control"],
  shift: ["⇧", "Shift", "Shift"],
  alt: ["⌥", "Alt", "Alt"],
  enter: ["↵", "Enter", "Enter"],
  esc: ["Esc", "Esc", "Escape"],
  up: ["↑", "↑", "Up"],
  down: ["↓", "↓", "Down"],
  left: ["←", "←", "Left"],
  right: ["→", "→", "Right"],
};

/** Tells Mac and Windows apart, and sinks together with the real key. */
export function Kbd({ keys, live = true, className }: KbdProps) {
  const mac = React.useSyncExternalStore(never, isMac, () => true);
  const [down, setDown] = React.useState<string[]>([]);
  const list = keys.split("+").map((k) => k.trim().toLowerCase());
  React.useEffect(() => {
    if (!live) return;
    const name = (e: KeyboardEvent) => ({ Meta: "mod", Control: "mod", Shift: "shift", Alt: "alt", Enter: "enter", Escape: "esc", ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" })[e.key] ?? e.key.toLowerCase();
    const press = (e: KeyboardEvent) => setDown((d) => (d.includes(name(e)) ? d : [...d, name(e)]));
    // A Mac never tells you a letter went up while Command is held, so letting go of Command clears all.
    const lift = (e: KeyboardEvent) => setDown((d) => (name(e) === "mod" ? [] : d.filter((k) => k !== name(e))));
    const clear = () => setDown([]);
    addEventListener("keydown", press);
    addEventListener("keyup", lift);
    addEventListener("blur", clear);
    return () => {
      removeEventListener("keydown", press);
      removeEventListener("keyup", lift);
      removeEventListener("blur", clear);
    };
  }, [live]);
  return (
    <kbd data-slot="kbd" aria-label={list.map((k) => SIGNS[k]?.[2] ?? k.toUpperCase()).join(" ")} className={cn("inline-flex gap-1 font-sans", className)}>
      {list.map((k) => {
        const on = down.includes(k);
        return (
          <span
            key={k}
            aria-hidden="true"
            className={cn(
              "inline-grid h-6 min-w-6 place-items-center rounded-[7px] px-1.5 text-xs font-medium transition-[translate,box-shadow,background-color,color] duration-100",
              on ? "translate-y-0.5 bg-brand/18 text-brand-text shadow-none" : "bg-surface text-body shadow-[0_2px_0_var(--line-strong)]",
            )}
          >
            {SIGNS[k]?.[mac ? 0 : 1] ?? k.toUpperCase()}
          </span>
        );
      })}
    </kbd>
  );
}
