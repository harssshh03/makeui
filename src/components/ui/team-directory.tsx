"use client";

import * as React from "react";
import { motion } from "motion/react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { Face, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TeamPerson {
  id: string;
  name: string;
  role: string;
  team: string;
  /** Desk on the plan. Leave it out for people who work somewhere else. */
  desk?: { x: number; y: number };
  /** What they say about themselves today. */
  status?: string;
  here: boolean;
}

export interface TeamDirectoryProps {
  people: TeamPerson[];
  /** Rooms on the plan, in the same units as the desks: 0 to 100. */
  rooms: { name: string; x: number; y: number; w: number; h: number }[];
  className?: string;
}

/** Find a person and see where they sit. Or press a desk and see who it is. */
export function TeamDirectory({ people, rooms, className }: TeamDirectoryProps) {
  const id = React.useId();
  const spring = useSettle();
  const [find, setFind] = React.useState("");
  const [on, setOn] = React.useState(people[0]?.id);
  const [over, setOver] = React.useState<string | null>(null);
  const list = people.filter((p) => `${p.name} ${p.role} ${p.team}`.toLowerCase().includes(find.trim().toLowerCase()));
  const teams = [...new Set(list.map((p) => p.team))];
  const lit = people.find((p) => p.id === (over ?? on));
  return (
    <div data-slot="team-directory" className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}>
      <div className="flex h-full flex-col @2xl:flex-row">
        <section aria-label="People" className="flex min-h-0 flex-1 flex-col @2xl:w-72 @2xl:flex-none">
          <header className="px-6 pt-5 pb-3">
            <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">
              Everyone <span className="ml-1 text-sm font-normal tracking-normal text-muted-foreground tabular-nums">{people.filter((p) => p.here).length} are in</span>
            </h1>
            <label className="mt-3 flex h-10 items-center gap-2 rounded-xl bg-accent px-3 transition-colors focus-within:bg-brand/10">
              <MagnifyingGlassIcon weight="bold" className="size-4 text-muted-foreground" />
              <input type="search" aria-label="Name, role or team" placeholder="Name, role or team" value={find} onChange={(e) => setFind(e.target.value)} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm [&::-webkit-search-cancel-button]:hidden" />
            </label>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
            {teams.map((t) => (
              <section key={t} aria-label={t}>
                <h2 className="mt-3 mb-1 px-3 text-[13px] font-normal text-muted-foreground">{t}</h2>
                <ul className="m-0 list-none p-0">
                  {list
                    .filter((p) => p.team === t)
                    .map((p) => (
                      <li key={p.id} className="relative isolate">
                        {on === p.id ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-2xl bg-accent" /> : null}
                        <button type="button" aria-pressed={on === p.id} onPointerEnter={() => setOver(p.id)} onPointerLeave={() => setOver(null)} onClick={() => setOn(p.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2 text-left text-fg outline-none focus-visible:bg-brand/12">
                          <span className="relative">
                            <Face name={p.name} className={cn("size-9", !p.here && "opacity-55")} />
                            <span className={cn("absolute right-0 bottom-0 size-2.5 rounded-full", p.here ? "bg-success" : "bg-[color-mix(in_srgb,var(--fg)_26%,var(--bg))]")} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{p.name}</span>
                            <span className="block truncate text-[13px] text-muted-foreground">{p.role}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
            {list.length ? null : <p className="m-0 px-3 py-14 text-center text-muted-foreground">Nobody like that works here. Yet.</p>}
          </div>
        </section>
        <section aria-label="Where they sit" className="m-3 mt-0 flex min-w-0 flex-col rounded-3xl bg-bg p-3 shadow-[var(--shadow-tactile-surface)] @2xl:mt-3 @2xl:ml-0 @2xl:flex-1">
          <div className="relative min-h-60 flex-1">
            {rooms.map((r) => (
              <div key={r.name} style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` }} className="absolute p-1">
                <div className="h-full rounded-2xl bg-accent/70 px-3 py-2 text-xs text-muted-foreground">{r.name}</div>
              </div>
            ))}
            {people.map((p) => (p.desk ? <span key={p.id} aria-hidden="true" style={{ left: `${p.desk.x}%`, top: `${p.desk.y}%` }} className="absolute mt-3.5 h-9 w-17 -translate-x-1/2 rounded-xl bg-bg shadow-[var(--shadow-tactile-surface)]" /> : null))}
            {people.map((p) =>
              p.desk ? (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`${p.name}, ${p.role}`}
                  onPointerEnter={() => setOver(p.id)}
                  onPointerLeave={() => setOver(null)}
                  onClick={() => setOn(p.id)}
                  style={{ left: `${p.desk.x}%`, top: `${p.desk.y}%` }}
                  className={cn("absolute -translate-1/2 cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none transition-[scale,opacity] duration-250 ease-[cubic-bezier(.2,0,0,1)] focus-visible:scale-125", lit?.id === p.id ? "z-10 scale-135" : lit && "opacity-55")}
                >
                  <Face name={p.name} className={cn("size-9 transition-shadow duration-250", lit?.id === p.id && "shadow-[var(--shadow-tactile-raised)]")} />
                </button>
              ) : null,
            )}
          </div>
          {lit ? (
            <div aria-live="polite" className="mt-3 flex items-center gap-3.5 rounded-2xl bg-accent p-3.5">
              <Face name={lit.name} className="size-12 text-base" />
              <span className="min-w-0 flex-1">
                <b className="block truncate text-base leading-tight font-semibold tracking-[-0.015em]">{lit.name}</b>
                <span className="block truncate text-muted-foreground">
                  {lit.role}
                  {lit.desk ? "" : ", works from somewhere else"}
                </span>
              </span>
              <span className="hidden max-w-[45%] truncate text-right text-body @xl:block">{lit.status}</span>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
