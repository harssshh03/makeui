"use client";

import * as React from "react";
import { motion, useMotionValue } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";

import { Btn, Face, field, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface KanbanCard {
  id: string;
  column: string;
  title: string;
  tag?: string;
  who?: string;
  /** Such as “Friday”. */
  due?: string;
}

export interface KanbanBoardProps {
  title: string;
  columns: string[];
  /** The order here is the order on the board. */
  cards: KanbanCard[];
  onChange: (cards: KanbanCard[]) => void;
  className?: string;
}

/** Drag a card anywhere. With the keyboard, focus a card and use the arrows. */
export function KanbanBoard({ title, columns, cards, onChange, className }: KanbanBoardProps) {
  const spring = useSettle();
  const board = React.useRef<HTMLDivElement>(null);
  const [held, setHeld] = React.useState<{ id: string; dx: number; dy: number; width: number } | null>(null);
  const [adding, setAdding] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState("");
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const live = React.useRef({ cards, onChange });
  React.useEffect(() => {
    live.current = { cards, onChange };
  });

  const put = React.useCallback((id: string, column: string, before: string | null) => {
    const { cards: now, onChange: tell } = live.current;
    const card = now.find((c) => c.id === id);
    if (!card) return;
    const rest = now.filter((c) => c.id !== id);
    const at = before ? rest.findIndex((c) => c.id === before) : rest.length;
    const next = [...rest.slice(0, at), { ...card, column }, ...rest.slice(at)];
    if (next.some((c, i) => c.id !== now[i]?.id || c.column !== now[i]?.column)) tell(next);
  }, []);

  // The card you hold floats over the board. Its place in the list moves as soon as you pass another one.
  React.useEffect(() => {
    if (!held) return;
    const move = (e: PointerEvent) => {
      const home = board.current?.getBoundingClientRect();
      if (!home) return;
      x.set(e.clientX - home.left - held.dx);
      y.set(e.clientY - home.top - held.dy);
      const lists = [...(board.current?.querySelectorAll<HTMLElement>("[data-column]") ?? [])];
      const list = lists.find((l) => {
        const box = l.getBoundingClientRect();
        return e.clientX >= box.left - 6 && e.clientX <= box.right + 6;
      });
      if (!list) return;
      const middle = e.clientY - held.dy + 36;
      const below = [...list.querySelectorAll<HTMLElement>("[data-card]")].find((c) => {
        const box = c.getBoundingClientRect();
        return c.dataset.card !== held.id && middle < box.top + box.height / 2;
      });
      put(held.id, list.dataset.column!, below?.dataset.card ?? null);
    };
    const drop = () => setHeld(null);
    addEventListener("pointermove", move);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
    };
  }, [held, put, x, y]);

  const face = (c: KanbanCard) => (
    <>
      <span className="block leading-snug font-medium">{c.title}</span>
      <span className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
        {c.tag ? <span className="rounded-md bg-accent px-1.5 py-0.5">{c.tag}</span> : null}
        {c.due}
        {c.who ? <Face name={c.who} className="ml-auto size-6 text-[10px]" /> : null}
      </span>
    </>
  );
  const holding = cards.find((c) => c.id === held?.id);

  return (
    <div ref={board} data-slot="kanban-board" className={cn("@container relative flex h-full w-full flex-col overflow-hidden bg-ground text-sm text-fg", held && "cursor-grabbing select-none", className)}>
      <header className="flex items-center justify-between px-6 pt-5 pb-4">
        <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">{title}</h1>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {cards.filter((c) => c.column === columns.at(-1)).length} of {cards.length} done
        </span>
      </header>
      <div className="flex min-h-0 flex-1 snap-x scroll-px-3 gap-3 overflow-x-auto px-3 pb-3 [scrollbar-width:none]">
        {columns.map((col, k) => {
          const mine = cards.filter((c) => c.column === col);
          return (
            <section key={col} aria-label={col} data-column={col} className="flex w-60 min-w-52 shrink-0 snap-start flex-col rounded-3xl bg-tray @3xl:w-auto @3xl:flex-1">
              <h2 className="m-0 flex items-center justify-between py-2 pr-2 pl-4 text-sm font-medium">
                <span>
                  {col} <span className="ml-1 font-normal text-muted-foreground tabular-nums">{mine.length}</span>
                </span>
                <Btn size="icon" tone="quiet" aria-label={`Add to ${col}`} onClick={() => setAdding(col)}>
                  <PlusIcon weight="bold" className="size-3.5" />
                </Btn>
              </h2>
              <ul className="m-0 flex min-h-0 flex-1 list-none flex-col gap-1.5 overflow-y-auto px-1.5 pt-0.5 pb-1.5 [scrollbar-width:none]">
                {adding === col ? (
                  <li>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const name = String(new FormData(e.currentTarget).get("title") ?? "").trim();
                        if (name) onChange([{ id: `new-${cards.length}-${name}`, column: col, title: name }, ...cards]);
                        setAdding(null);
                      }}
                    >
                      <input autoFocus name="title" aria-label={`New card in ${col}`} placeholder="What needs doing?" onBlur={(e) => e.currentTarget.form?.requestSubmit()} onKeyDown={(e) => e.key === "Escape" && setAdding(null)} className={cn(field, "h-12 rounded-[18px] bg-bg px-3.5")} />
                    </form>
                  </li>
                ) : null}
                {mine.map((c, i) => (
                  <motion.li key={c.id} layout layoutId={c.id} transition={spring} data-card={c.id}>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`${c.title}. ${col}, ${i + 1} of ${mine.length}`}
                      onPointerDown={(e) => {
                        if (e.button || (e.pointerType === "touch" && e.isPrimary === false)) return;
                        const box = e.currentTarget.getBoundingClientRect();
                        const home = board.current?.getBoundingClientRect();
                        x.set(box.left - (home?.left ?? 0));
                        y.set(box.top - (home?.top ?? 0));
                        setHeld({ id: c.id, dx: e.clientX - box.left, dy: e.clientY - box.top, width: box.width });
                      }}
                      onKeyDown={(e) => {
                        const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                        const up = { ArrowUp: -1, ArrowDown: 1 }[e.key];
                        const to = side ? columns[k + side] : col;
                        if (!to || (!side && !up)) return;
                        e.preventDefault();
                        if (side) put(c.id, to, cards.find((o) => o.column === to)?.id ?? null);
                        else if (up === -1 && mine[i - 1]) put(c.id, col, mine[i - 1]!.id);
                        else if (up === 1 && mine[i + 1]) put(c.id, col, mine[i + 2]?.id ?? null);
                        setSaid(`${c.title}, ${to}`);
                        requestAnimationFrame(() => board.current?.querySelector<HTMLElement>(`[data-card="${c.id}"] > [role=button]`)?.focus());
                      }}
                      className={cn("cursor-grab touch-none rounded-[18px] p-3.5 outline-none transition-[background-color,opacity,box-shadow] duration-150 focus-visible:shadow-[var(--focus-ring)]", held?.id === c.id ? "bg-brand/12 [&>*]:opacity-0" : "bg-bg shadow-[var(--shadow-tactile-surface)]")}
                    >
                      {face(c)}
                    </div>
                  </motion.li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {holding && held ? (
        <motion.div aria-hidden="true" style={{ x, y, width: held.width }} initial={{ rotate: 0, scale: 1 }} animate={{ rotate: 2.5, scale: 1.03 }} transition={spring} className="pointer-events-none absolute top-0 left-0 z-20 rounded-[18px] bg-bg p-3.5 shadow-[var(--shadow-tactile-raised)]">
          {face(holding)}
        </motion.div>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </div>
  );
}
