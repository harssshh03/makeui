"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ControlTile {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** A line under the name while it is on. */
  note?: string;
  /** Things to choose from when the tile is held. */
  more?: string[];
}

export interface ControlCenterProps {
  tiles: ControlTile[];
  /** Ids of the tiles that are on. */
  value: string[];
  onValueChange: (value: string[]) => void;
  /** Bars you slide up and down, with a value from 0 to 1. */
  levels?: { id: string; label: string; icon: React.ReactNode; value: number; onChange: (value: number) => void }[];
  className?: string;
}

/** Press for on and off, press and hold for the rest. */
export function ControlCenter({ tiles, value, onValueChange, levels = [], className }: ControlCenterProps) {
  const spring = useSettle();
  const [held, setHeld] = React.useState<string | null>(null);
  const [picked, setPicked] = React.useState<Record<string, string>>({});
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const long = React.useRef(false);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const open = tiles.find((t) => t.id === held);
  const flip = (id: string) => onValueChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);

  return (
    <div data-slot="control-center" onKeyDown={(e) => e.key === "Escape" && setHeld(null)} className={cn("relative w-full max-w-76 rounded-[32px] bg-bg p-3 text-left text-sm text-fg shadow-[var(--shadow-tactile-raised)]", className)}>
      <div className={cn("grid grid-cols-4 gap-2.5 transition-[filter,opacity] duration-200", open && "opacity-40 blur-[2px]")} inert={Boolean(open)}>
        {tiles.map((tile, i) => {
          const on = value.includes(tile.id);
          const wide = i < 2;
          return (
            <button
              key={tile.id}
              type="button"
              aria-pressed={on}
              aria-label={tile.label}
              aria-haspopup={tile.more ? "dialog" : undefined}
              onPointerDown={() => {
                long.current = false;
                if (tile.more) {
                  timer.current = setTimeout(() => {
                    long.current = true;
                    setHeld(tile.id);
                  }, 380);
                }
              }}
              onPointerUp={() => clearTimeout(timer.current)}
              onPointerLeave={() => clearTimeout(timer.current)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (tile.more) setHeld(tile.id);
              }}
              onClick={() => !long.current && flip(tile.id)}
              className={cn(
                "flex h-16 cursor-pointer touch-manipulation items-center border-0 outline-none transition-[background-color,color,scale] duration-200 ease-out active:scale-[0.94] focus-visible:shadow-[var(--focus-ring)] motion-reduce:active:scale-100",
                wide ? "col-span-2 gap-2.5 rounded-[22px] px-3 text-left" : "justify-center rounded-[22px]",
                on ? "bg-[oklch(from_var(--brand)_0.54_c_h)] text-white" : "bg-accent text-fg",
              )}
            >
              <span className="grid size-6 shrink-0 place-items-center">{tile.icon}</span>
              {wide ? (
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate font-medium">{tile.label}</span>
                  <span className={cn("truncate text-xs", on ? "text-white" : "text-muted-foreground")}>{on ? (picked[tile.id] ?? tile.note ?? "On") : "Off"}</span>
                </span>
              ) : null}
            </button>
          );
        })}
        {levels.map((level) => (
          <Level key={level.id} {...level} />
        ))}
      </div>
      <AnimatePresence>
        {open?.more ? (
          <motion.div
            role="dialog"
            aria-label={open.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={spring}
            className="absolute inset-3 flex flex-col rounded-[24px] bg-bg p-3 shadow-[var(--shadow-tactile-raised)] dark:bg-surface"
          >
            <div className="flex items-center gap-2.5 px-1 pb-2">
              {open.icon}
              <span className="flex-1 text-[15px] font-semibold">{open.label}</span>
              <Btn size="sm" autoFocus onClick={() => setHeld(null)}>
                Done
              </Btn>
            </div>
            <div role="radiogroup" aria-label={open.label} className="min-h-0 flex-1 overflow-y-auto">
              {open.more.map((name) => {
                const chosen = value.includes(open.id) && (picked[open.id] ?? open.note) === name;
                return (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    onClick={() => {
                      setPicked((p) => ({ ...p, [open.id]: name }));
                      if (!value.includes(open.id)) flip(open.id);
                    }}
                    className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border-0 bg-transparent px-2.5 text-left text-fg outline-none hover:bg-accent focus-visible:bg-accent"
                  >
                    {name}
                    {chosen ? <CheckIcon weight="bold" className="size-4 text-brand" /> : null}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Level({ label, icon, value, onChange }: { label: string; icon: React.ReactNode; value: number; onChange: (value: number) => void }) {
  const set = (n: number) => onChange(Math.min(1, Math.max(0, n)));
  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    set(1 - (e.clientY - box.top) / box.height);
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        follow(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && follow(e)}
      onKeyDown={(e) => {
        const by = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
        if (!by) return;
        e.preventDefault();
        set(value + by);
      }}
      className="relative col-span-2 h-34 cursor-ns-resize touch-none overflow-hidden rounded-[22px] bg-accent outline-none focus-visible:shadow-[var(--focus-ring)]"
    >
      <span className="absolute inset-0 origin-bottom bg-[color-mix(in_oklab,var(--brand)_34%,var(--bg))]" style={{ transform: `scaleY(${value})` }} />
      <span className="absolute bottom-3.5 left-3.5 text-brand-text">{icon}</span>
    </div>
  );
}
