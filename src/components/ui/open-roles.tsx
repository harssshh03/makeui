"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface OpenRole {
  title: string;
  team: string;
  place: string;
  type: string;
  href: string;
}

export interface OpenRolesProps {
  title: string;
  roles: OpenRole[];
  /** What to say, and where to write, when nothing fits. */
  none?: React.ReactNode;
  className?: string;
}

/** Teams with a number next to them, so you never open an empty one. */
export function OpenRoles({ title, roles, none, className }: OpenRolesProps) {
  const spring = useSettle();
  const [team, setTeam] = React.useState("All");
  const teams = ["All", ...new Set(roles.map((r) => r.team))];
  const shown = roles.filter((r) => team === "All" || r.team === team);
  return (
    <section data-slot="open-roles" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <header className="px-5 pt-7 pb-6 @3xl:px-7 @3xl:pt-10">
        <h2 className="m-0 max-w-[16ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <div role="group" aria-label="Team" className="mt-6 -ml-3 flex flex-wrap gap-1">
          {teams.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={team === t}
              onClick={() => setTeam(t)}
              className={cn("h-9 cursor-pointer rounded-xl border-0 bg-transparent px-3 font-medium outline-none transition-colors focus-visible:bg-brand/12", team === t ? "bg-accent text-fg" : "text-muted-foreground hover:text-fg")}
            >
              {t} <span className="ml-1 font-normal text-muted-foreground tabular-nums">{t === "All" ? roles.length : roles.filter((r) => r.team === t).length}</span>
            </button>
          ))}
        </div>
      </header>
      <ul className="m-0 list-none p-0">
        <AnimatePresence initial={false}>
          {shown.map((r) => (
            <motion.li key={r.title} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
              <a href={r.href} className="group flex items-center gap-4 rounded-[22px] px-5 py-4 text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12 @3xl:px-7">
                <span className="min-w-0 flex-1 @md:flex @md:items-baseline @md:gap-6">
                  <span className="block flex-1 text-base font-medium tracking-[-0.01em]">{r.title}</span>
                  <span className="block text-muted-foreground @md:w-28">{r.place}</span>
                  <span className="hidden text-muted-foreground @md:block @md:w-20">{r.type}</span>
                </span>
                <ArrowRightIcon weight="bold" className="size-4 shrink-0 text-muted-foreground transition-[translate,color] duration-200 group-hover:translate-x-0.5 group-hover:text-fg" />
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {none ? <p className="mx-5 mt-4 mb-5 text-muted-foreground @3xl:mx-7">{none}</p> : null}
    </section>
  );
}
