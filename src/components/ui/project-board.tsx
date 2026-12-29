"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";

import { Face, Fold, Meter, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ProjectBoardProps {
  name: string;
  /** One line about how it is going. */
  mood: string;
  /** Days left until it should be finished. */
  left: number;
  goals: { id: string; name: string; steps: { name: string; done: boolean; who: string; late?: string }[] }[];
  onChange: (goals: ProjectBoardProps["goals"]) => void;
  news: { who: string; text: string; when: string }[];
  className?: string;
}

/** Everything here can be ticked. The rings, the people and the late list follow at once. */
export function ProjectBoard({ name, mood, left, goals, onChange, news, className }: ProjectBoardProps) {
  const spring = useSettle();
  const [open, setOpen] = React.useState<string | null>(goals[0]?.id ?? null);
  const [who, setWho] = React.useState<string | null>(null);
  const steps = goals.flatMap((g) => g.steps.map((s, i) => ({ ...s, goal: g.id, i })));
  const done = steps.filter((s) => s.done).length;
  const share = done / (steps.length || 1);
  const people = [...new Set(steps.map((s) => s.who))].map((p) => ({ name: p, open: steps.filter((s) => s.who === p && !s.done).length })).sort((a, b) => b.open - a.open);
  const most = Math.max(...people.map((p) => p.open), 1);
  const late = steps.filter((s) => s.late && !s.done);
  const tick = (goal: string, i: number) => onChange(goals.map((g) => (g.id === goal ? { ...g, steps: g.steps.map((s, k) => (k === i ? { ...s, done: !s.done } : s)) } : g)));
  const ring = 2 * Math.PI * 42;
  const panel = "rounded-3xl bg-bg p-5 shadow-[var(--shadow-tactile-surface)]";
  const box = (on: boolean) => cn("grid size-5 shrink-0 place-items-center rounded-[7px] transition-colors duration-150", on ? "bg-brand text-white" : "bg-line-strong text-transparent");
  return (
    <div data-slot="project-board" className={cn("@container h-full w-full overflow-y-auto bg-ground text-sm text-fg", className)}>
      <div className="grid gap-3 p-3 @3xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <header className="flex items-center gap-5 px-3 pt-4 pb-3 @3xl:col-span-2">
          <svg viewBox="0 0 100 100" role="img" aria-label={`${Math.round(share * 100)} percent done`} className="size-20 shrink-0 -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" strokeWidth="11" />
            <motion.circle cx="50" cy="50" r="42" fill="none" stroke="var(--brand)" strokeWidth="11" strokeLinecap="round" strokeDasharray={ring} initial={false} animate={{ strokeDashoffset: ring * (1 - share) }} transition={spring} />
            <text x="50" y="50" dy="0.36em" textAnchor="middle" transform="rotate(90 50 50)" className="fill-fg text-[24px] font-semibold tracking-[-0.03em] tabular-nums">
              {Math.round(share * 100)}
            </text>
          </svg>
          <div className="min-w-0">
            <h1 className="m-0 truncate text-2xl leading-tight font-semibold tracking-[-0.035em]">{name}</h1>
            <p className="m-0 mt-0.5 text-body">{mood}</p>
            <p className="m-0 mt-1 text-[13px] text-muted-foreground tabular-nums">
              {done} of {steps.length} done, {left} days left
            </p>
          </div>
        </header>
        <section aria-label="Goals" className={cn(panel, "p-2")}>
          {goals.map((g) => {
            const ok = g.steps.filter((s) => s.done).length;
            const on = open === g.id;
            return (
              <div key={g.id} className={cn("rounded-2xl transition-colors duration-200", on && "bg-accent/60")}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : g.id)} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl border-0 bg-transparent px-4 py-3.5 text-left text-fg outline-none transition-colors hover:bg-accent/60 focus-visible:bg-brand/12 aria-expanded:hover:bg-transparent">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium tracking-[-0.01em]">{g.name}</span>
                    <Meter value={ok / (g.steps.length || 1)} label={`${g.name}, done`} tone={ok === g.steps.length ? "bg-success" : "bg-brand"} className="mt-2" />
                  </span>
                  <span className="w-10 text-right text-[13px] text-muted-foreground tabular-nums">
                    {ok}/{g.steps.length}
                  </span>
                  <CaretDownIcon weight="bold" className={cn("size-3.5 text-muted-foreground transition-transform duration-200", on && "rotate-180")} />
                </button>
                <Fold open={on}>
                  <ul className="m-0 list-none px-2 pt-0 pb-2">
                    {g.steps.map((s, i) => (
                      <li key={s.name} className={cn("transition-opacity duration-200", who && who !== s.who && "opacity-30")}>
                        <button type="button" role="checkbox" aria-checked={s.done} onClick={() => tick(g.id, i)} className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-2 text-left text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12">
                          <span className={box(s.done)}>
                            <CheckIcon weight="bold" className="size-3.5" />
                          </span>
                          <span className={cn("min-w-0 flex-1 truncate transition-colors", s.done && "text-muted-foreground")}>{s.name}</span>
                          <Face name={s.who} className="size-6 text-[10px]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </Fold>
              </div>
            );
          })}
        </section>
        <div className="flex min-w-0 flex-col gap-3">
          <section aria-label="Late" className={panel}>
            <h2 className="m-0 flex items-center justify-between text-[15px] font-semibold tracking-[-0.01em]">
              Late <span className={cn("text-[13px] font-normal tabular-nums", late.length ? "text-destructive" : "text-muted-foreground")}>{late.length || "Nothing"}</span>
            </h2>
            <ul className="m-0 mt-1 list-none p-0">
              <AnimatePresence initial={false}>
                {late.map((s) => (
                  <motion.li key={s.goal + s.name} initial={{ height: 0, opacity: 0 }} animate={{ height: 44, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
                    <button type="button" aria-label={`Done: ${s.name}`} onClick={() => tick(s.goal, s.i)} className="flex h-11 w-full cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left text-fg outline-none focus-visible:text-brand-text">
                      <span className={box(false)}>
                        <CheckIcon weight="bold" className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{s.name}</span>
                      <span className="text-[13px] text-destructive">{s.late}</span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
          <section aria-label="People" className={panel} onPointerLeave={() => setWho(null)}>
            <h2 className="m-0 mb-1.5 text-[15px] font-semibold tracking-[-0.01em]">Who has how much</h2>
            <ul className="m-0 list-none p-0">
              {people.map((p) => (
                <motion.li key={p.name} layout="position" transition={spring} onPointerEnter={() => setWho(p.name)} className="flex h-10 items-center gap-3">
                  <Face name={p.name} className="size-7 text-[11px]" />
                  <span className="w-20 truncate">{p.name.split(" ")[0]}</span>
                  <span className="h-1.5 flex-1 rounded-full bg-accent">
                    <motion.span initial={false} animate={{ width: `${(p.open / most) * 100}%` }} transition={spring} className="block h-full rounded-full bg-chart-1" />
                  </span>
                  <span className="w-4 text-right text-[13px] text-muted-foreground tabular-nums">{p.open}</span>
                </motion.li>
              ))}
            </ul>
          </section>
          <section aria-label="News" className={cn(panel, "flex-1")}>
            <h2 className="m-0 mb-1.5 text-[15px] font-semibold tracking-[-0.01em]">Since yesterday</h2>
            <ul className="m-0 list-none p-0">
              {news.map((n) => (
                <li key={n.text} className="flex gap-3 py-2">
                  <Face name={n.who} className="size-7 text-[11px]" />
                  <span className="min-w-0 flex-1 leading-snug">
                    <b className="font-medium">{n.who.split(" ")[0]}</b> <span className="text-body">{n.text}</span>
                    <span className="block text-[13px] text-muted-foreground">{n.when}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
