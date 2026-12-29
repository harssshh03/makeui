"use client";

import * as React from "react";
import { motion } from "motion/react";

import { Face, Fold, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TeamMember {
  name: string;
  role: string;
  /** Something a colleague would tell you. */
  about: string;
  /** Leave it out to show initials. */
  photo?: string;
}

export interface TeamProps {
  title: string;
  text?: string;
  people: TeamMember[];
  className?: string;
}

/** Press a person to read a line about them. The rest make room. */
export function Team({ title, text, people, className }: TeamProps) {
  const spring = useSettle();
  const [on, setOn] = React.useState<string | null>(people[0]?.name ?? null);
  return (
    <section data-slot="team" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-sm text-fg @3xl:px-12 @3xl:py-14", className)}>
      <div className="grid gap-8 @xl:grid-cols-[1fr_1.5fr] @xl:gap-10">
        <div>
          <h2 className="m-0 max-w-[12ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
          {text ? <p className="mt-4 mb-0 max-w-72 text-base leading-relaxed text-body">{text}</p> : null}
        </div>
        <ul className="m-0 -mx-3 list-none p-0">
          {people.map((p) => {
            const open = on === p.name;
            return (
              <li key={p.name} className={cn("rounded-[22px] transition-colors duration-250", open && "bg-accent")}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOn(open ? null : p.name)}
                  className="flex w-full cursor-pointer items-center gap-4 rounded-[22px] border-0 bg-transparent p-3 text-left text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12 aria-expanded:hover:bg-transparent"
                >
                  <motion.span initial={false} animate={{ width: open ? 56 : 44, height: open ? 56 : 44 }} transition={spring} className="grid shrink-0 overflow-hidden rounded-full">
                    {p.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.photo} alt="" className="size-full object-cover" />
                    ) : (
                      <Face name={p.name} className="size-full text-sm" />
                    )}
                  </motion.span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium tracking-[-0.01em]">{p.name}</span>
                    <span className="block text-muted-foreground">{p.role}</span>
                  </span>
                </button>
                <Fold open={open}>
                  <p className="m-0 pr-5 pb-4 pl-[5.25rem] leading-relaxed text-body">{p.about}</p>
                </Fold>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
