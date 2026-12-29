"use client";

import * as React from "react";
import { Reorder, useDragControls } from "motion/react";
import { DotsSixVerticalIcon } from "@phosphor-icons/react";

import { Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ReorderItem {
  id: string;
  label: string;
  note?: string;
}

export interface ReorderableListProps {
  items: ReorderItem[];
  onChange: (items: ReorderItem[]) => void;
  label: string;
  className?: string;
}

/** Only the handle drags, so a phone can still scroll. With the handle focused, use the arrows. */
export function ReorderableList({ items, onChange, label, className }: ReorderableListProps) {
  const [said, setSaid] = React.useState("");
  const move = (from: number, by: number) => {
    const to = from + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [one] = next.splice(from, 1);
    next.splice(to, 0, one!);
    onChange(next);
    setSaid(`${one!.label}, now ${to + 1} of ${items.length}`);
  };
  return (
    <div data-slot="reorderable-list" className={cn("w-full text-sm text-fg", className)}>
      <Reorder.Group axis="y" values={items} onReorder={onChange} aria-label={label} className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item, i) => (
          <Row key={item.id} item={item} place={i + 1} onMove={(by) => move(i, by)} />
        ))}
      </Reorder.Group>
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </div>
  );
}

function Row({ item, place, onMove }: { item: ReorderItem; place: number; onMove: (by: number) => void }) {
  const controls = useDragControls();
  const spring = useSettle();
  const [held, setHeld] = React.useState(false);
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => setHeld(false)}
      animate={{ scale: held ? 1.02 : 1 }}
      transition={spring}
      className={cn("relative flex h-13 items-center gap-3 rounded-2xl bg-bg pr-2 pl-4 transition-shadow duration-200", held ? "z-10 shadow-[var(--shadow-tactile-raised)]" : "shadow-[var(--shadow-tactile-surface)]")}
    >
      <Swap id={place} className="w-4 text-[13px] text-muted-foreground tabular-nums">
        {place}
      </Swap>
      <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
      {item.note ? <span className="text-[13px] text-muted-foreground tabular-nums">{item.note}</span> : null}
      <button
        type="button"
        aria-label={`Move ${item.label}. Use the arrow keys`}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={(e) => {
          const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
          if (!by) return;
          e.preventDefault();
          onMove(by);
        }}
        className="grid size-9 cursor-grab touch-none place-items-center rounded-[10px] border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:bg-brand/14 focus-visible:text-brand-text active:cursor-grabbing"
      >
        <DotsSixVerticalIcon weight="bold" className="size-4.5" />
      </button>
    </Reorder.Item>
  );
}
