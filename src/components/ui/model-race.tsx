"use client";

import { Btn, Panel, PanelHead, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Racer {
  id: string;
  name: string;
  /** What it has written so far. */
  text: string;
  /** How far it is, 0 to 1. */
  share: number;
  /** Time on the clock, in milliseconds. */
  ms: number;
}

export interface ModelRaceProps {
  /** What all of them were asked. */
  question: string;
  racers: Racer[];
  /** Somebody is still running. */
  running: boolean;
  /** Called by the button. */
  onStart: () => void;
  className?: string;
}

const PLACES = ["First", "Second", "Third", "Fourth"];

/** Same question, same start. Each lane fills while its model writes, and the first one home wins. */
export function ModelRace({ question, racers, running, onStart, className }: ModelRaceProps) {
  const home = racers.filter((r) => r.share >= 1).sort((a, b) => a.ms - b.ms);
  return (
    <Panel data-slot="model-race" className={className}>
      <PanelHead title={question} note={running ? "They are off" : home.length ? `${home[0]!.name} was first` : "Ready"}>
        <Btn onClick={onStart} disabled={running}>
          {home.length && !running ? "Again" : "Start"}
        </Btn>
      </PanelHead>
      <ul className="m-0 mt-4 flex list-none flex-col gap-4 p-0">
        {racers.map((r) => {
          const place = home.indexOf(r);
          return (
            <li key={r.id}>
              <span className="flex items-baseline justify-between">
                <span className="font-medium">
                  {r.name}{" "}
                  <span className={cn("text-[13px] font-normal", place === 0 ? "text-brand-text" : "text-muted-foreground")}>
                    <Swap id={place}>{PLACES[place] ?? ""}</Swap>
                  </span>
                </span>
                <span className="text-[13px] text-body tabular-nums">{(r.ms / 1000).toFixed(1)} s</span>
              </span>
              <span role="progressbar" aria-label={r.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r.share * 100)} className="mt-2 block h-2.5 overflow-hidden rounded-full bg-accent">
                <span style={{ width: `${Math.min(1, r.share) * 100}%` }} className={cn("block h-full rounded-full transition-[width,background-color] duration-150 ease-linear", place > 0 ? "bg-[color-mix(in_srgb,var(--brand)_45%,var(--bg))]" : "bg-brand")} />
              </span>
              <span className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-body">{r.text}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
