"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";

import { Face, Glow, Panel, popup, Spin, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RouterTeam {
  id: string;
  name: string;
  icon: React.ReactNode;
}

export interface RoutedTicket {
  id: string;
  from: string;
  text: string;
  /** Id of the team it went to. Null while it is being read. */
  team: string | null;
  /** Why it went there: "Says the word refund". */
  why?: string;
  /** Somebody moved it by hand. */
  moved?: boolean;
}

export interface TicketRouterProps {
  teams: RouterTeam[];
  /** Newest first. */
  tickets: RoutedTicket[];
  /** Called when somebody sends it to a different team. */
  onMove: (ticket: string, team: string) => void;
  className?: string;
}

/** Every ticket says where it went and why. Wrong team? Pick another one from the menu. */
export function TicketRouter({ teams, tickets, onMove, className }: TicketRouterProps) {
  const spring = useSettle();
  return (
    <Panel data-slot="ticket-router" className={cn("p-2.5", className)}>
      <ul aria-label="Teams" className="m-0 grid list-none grid-cols-3 gap-1.5 p-0">
        {teams.map((t) => {
          const n = tickets.filter((x) => x.team === t.id).length;
          return (
            <li key={t.id} className="flex h-11 items-center gap-2 rounded-2xl bg-surface px-3 text-[13px]">
              <span aria-hidden="true" className="text-body [&_svg]:size-4.5">
                {t.icon}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{t.name}</span>
              <span className="text-body tabular-nums">
                <Swap id={n}>{n}</Swap>
              </span>
            </li>
          );
        })}
      </ul>
      <ul aria-label="Tickets" aria-live="polite" className="m-0 mt-1.5 list-none p-0">
        <AnimatePresence initial={false}>
          {tickets.map((t) => {
            const team = teams.find((x) => x.id === t.team);
            return (
              <motion.li key={t.id} layout="position" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                <div className="flex items-start gap-3 px-2.5 py-2.5">
                  <Face name={t.from} className="mt-0.5 size-8 text-[11px]" />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block truncate">{t.text}</span>
                    <span className="block truncate text-[13px] text-muted-foreground">{team ? (t.moved ? "Moved by hand" : t.why) : <Glow>Reading it</Glow>}</span>
                  </span>
                  {team ? (
                    <BaseMenu.Root>
                      <BaseMenu.Trigger aria-label={`Goes to ${team.name}. Change`} className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-[13px] font-medium text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-brand/14 data-[popup-open]:bg-accent">
                        <Swap id={team.id}>{team.name}</Swap>
                        <CaretDownIcon weight="bold" aria-hidden="true" className="size-3 text-muted-foreground" />
                      </BaseMenu.Trigger>
                      <BaseMenu.Portal>
                        <BaseMenu.Positioner align="end" sideOffset={6} className="z-50">
                          <BaseMenu.Popup className={cn(popup, "w-44")}>
                            {teams.map((x) => (
                              <BaseMenu.Item key={x.id} onClick={() => x.id !== t.team && onMove(t.id, x.id)} className="flex h-9 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 outline-none data-[highlighted]:bg-accent [&_svg]:size-4 [&_svg]:text-body">
                                {x.icon}
                                <span className="flex-1">{x.name}</span>
                                {x.id === t.team ? <CheckIcon weight="bold" /> : null}
                              </BaseMenu.Item>
                            ))}
                          </BaseMenu.Popup>
                        </BaseMenu.Positioner>
                      </BaseMenu.Portal>
                    </BaseMenu.Root>
                  ) : (
                    <span className="grid size-8 place-items-center">
                      <Spin className="size-3.5" />
                    </span>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </Panel>
  );
}
