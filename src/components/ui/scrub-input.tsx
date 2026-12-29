"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ScrubInputProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the number. */
  unit?: string;
  className?: string;
}

/** Drag sideways on the label to change it. Shift moves ten at a time, Alt a tenth. */
export function ScrubInput({ label, value, onValueChange, min = -Infinity, max = Infinity, step = 1, unit, className }: ScrubInputProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const drag = React.useRef({ x: 0, sum: 0 });
  const [held, setHeld] = React.useState(false);
  const places = Math.max(String(step).split(".")[1]?.length ?? 0, 0);
  const pace = (e: { shiftKey: boolean; altKey: boolean }) => (e.shiftKey ? 10 : e.altKey ? 0.1 : 1);
  const set = (next: number) => onValueChange(Number(Math.min(max, Math.max(min, next)).toFixed(places + 1)));

  return (
    <label
      data-slot="scrub-input"
      className={cn("flex h-9 items-center rounded-[10px] bg-accent text-[13px] text-fg transition-colors duration-150 has-[input:focus-visible]:bg-brand/10", held && "bg-brand/14", className)}
    >
      <span
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, sum: value };
          setHeld(true);
        }}
        onPointerMove={(e) => {
          if (!held) return;
          drag.current.sum += ((e.clientX - drag.current.x) / 3) * step * pace(e);
          drag.current.x = e.clientX;
          set(Math.round(drag.current.sum / step) * step);
        }}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onClick={(e) => e.preventDefault()}
        className={cn("flex h-full cursor-ew-resize touch-none items-center pr-2 pl-3 transition-colors select-none", held ? "text-brand-text" : "text-muted-foreground hover:text-fg")}
      >
        {label}
      </span>
      <input
        inputMode="decimal"
        aria-label={label}
        value={draft ?? String(value)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          const next = Number(draft?.replace(",", "."));
          if (draft !== null && draft.trim() && !Number.isNaN(next)) set(next);
          setDraft(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          setDraft(null);
          set(value + by * step * pace(e));
        }}
        className="h-full w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-base tabular-nums outline-none sm:text-[13px]"
      />
      <span className="w-7 pl-1 text-muted-foreground">{unit}</span>
    </label>
  );
}
