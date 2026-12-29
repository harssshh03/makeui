"use client";

import * as React from "react";

import { IconMorph, type MorphIcon } from "@/components/ui/icon-morph";

const PAIRS: [MorphIcon, MorphIcon, string][] = [
  ["menu", "close", "Menu"],
  ["plus", "check", "Add"],
  ["arrow", "down", "Direction"],
  ["pause", "minus", "Lines"],
];

export default function Demo() {
  const [on, setOn] = React.useState<string[]>([]);
  return (
    <div className="flex gap-2.5">
      {PAIRS.map(([from, to, name]) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          aria-pressed={on.includes(name)}
          onClick={() => setOn(on.includes(name) ? on.filter((n) => n !== name) : [...on, name])}
          className="grid size-16 cursor-pointer place-items-center rounded-2xl border-0 bg-bg text-fg shadow-[var(--shadow-tactile-surface)] transition-[scale] duration-150 active:scale-95"
        >
          <IconMorph icon={on.includes(name) ? to : from} size={28} />
        </button>
      ))}
    </div>
  );
}
