"use client";

import * as React from "react";
import { CaretDownIcon, PlayIcon } from "@phosphor-icons/react";

import { Btn, Fold, Glow, Panel, PanelHead, Toggle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Routine {
  id: string;
  name: string;
  /** "8:00 AM" */
  time: string;
  /** 0 is Monday, 6 is Sunday. */
  days: number[];
  on: boolean;
  /** What it does, in a sentence. */
  text: string;
  /** Newest last. True means it went fine. */
  history: boolean[];
}

export interface AgentRoutinesProps {
  /** Each has a name, time, days, text, history and whether it is on. */
  routines: Routine[];
  /** Called with the whole list after a change. */
  onRoutinesChange: (routines: Routine[]) => void;
  /** Runs one now. Resolve when it is finished. */
  onRun?: (routine: Routine) => Promise<void>;
  className?: string;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Jobs an agent does on a schedule. Change the days right in the row, or run one early. */
export function AgentRoutines({ routines, onRoutinesChange, onRun, className }: AgentRoutinesProps) {
  const [open, setOpen] = React.useState<string | null>(routines[0]?.id ?? null);
  const [running, setRunning] = React.useState<string | null>(null);
  const change = (id: string, part: Partial<Routine>) =>
    onRoutinesChange(routines.map((r) => (r.id === id ? { ...r, ...part } : r)));
  const active = routines.filter((r) => r.on && r.days.length).length;

  return (
    <Panel data-slot="agent-routines" className={cn("p-2.5", className)}>
      <PanelHead className="px-2.5 pt-1.5 pb-2" title="Routines" note={active ? `${active} on` : "All off"} />
      <ul className="m-0 list-none space-y-1 p-0">
        {routines.map((r) => {
          const shown = open === r.id;
          return (
            <li key={r.id} className={cn("rounded-2xl transition-colors duration-200", shown && "bg-surface")}>
              <div className="flex items-center gap-3 p-2.5">
                <button
                  type="button"
                  aria-expanded={shown}
                  onClick={() => setOpen(shown ? null : r.id)}
                  className="group/row flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-lg border-0 bg-transparent p-0 text-left outline-none focus-visible:shadow-[var(--focus-ring)]"
                >
                  <span className={cn("w-17 shrink-0 font-medium tabular-nums transition-opacity", !r.on && "opacity-45")}>
                    {r.time}
                  </span>
                  <span className={cn("min-w-0 flex-1 truncate transition-opacity", !r.on && "opacity-45")}>
                    {running === r.id ? <Glow>Running now</Glow> : r.name}
                  </span>
                  <CaretDownIcon
                    weight="bold"
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 text-muted-foreground transition-[rotate,opacity] duration-200 motion-reduce:transition-none",
                      shown ? "rotate-180" : "opacity-0 group-hover/row:opacity-100 pointer-coarse:opacity-100",
                    )}
                  />
                </button>
                <Toggle on={r.on} onChange={(on) => change(r.id, { on })} label={r.name} />
              </div>
              <Fold open={shown} className="flex flex-col gap-4 px-2.5 pt-1 pb-3.5">
                <p className="m-0 text-[13px] leading-relaxed text-body">{r.text}</p>
                <div role="group" aria-label="Days" className="flex gap-1.5">
                  {DAYS.map((day, i) => {
                    const on = r.days.includes(i);
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-label={day}
                        aria-pressed={on}
                        onClick={() =>
                          change(r.id, { days: on ? r.days.filter((d) => d !== i) : [...r.days, i].sort() })
                        }
                        className={cn(
                          "grid size-8 cursor-pointer place-items-center rounded-full border-0 text-xs font-medium outline-none transition-[background-color,color,scale] duration-150 active:scale-90 motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
                          on ? "tactile bg-key text-key-fg" : "bg-accent text-muted-foreground hover:text-fg",
                        )}
                      >
                        {day[0]}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
                    <span aria-hidden="true" className="flex items-end gap-[3px]">
                      {r.history.map((ok, i) => (
                        <span
                          key={i}
                          className={cn("w-1.5 rounded-full", ok ? "h-4 bg-success/70" : "h-2 bg-destructive")}
                        />
                      ))}
                    </span>
                    {r.history.filter(Boolean).length} of {r.history.length} went fine
                  </span>
                  {onRun ? (
                    <Btn
                      size="sm"
                      disabled={running !== null}
                      onClick={() => {
                        setRunning(r.id);
                        void onRun(r).finally(() => setRunning(null));
                      }}
                    >
                      <PlayIcon weight="fill" className="size-3" aria-hidden="true" />
                      Run now
                    </Btn>
                  ) : null}
                </div>
              </Fold>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
