"use client";

import * as React from "react";
import { MinusIcon, PlusIcon } from "@phosphor-icons/react";

import { AgentCursor, type CursorStep } from "@/components/ui/agent-cursor";
import { Btn, Mark, Panel } from "@/components/ui/kit";

const STEPS: CursorStep[] = [
  { target: "place", say: "Choosing the lake cabin" },
  { target: "more", say: "Two nights", stay: 450 },
  { target: "more", say: "Three nights" },
  { target: "book", say: "Holding it for you", stay: 400 },
];

const PLACES = ["Forest hut", "Lake cabin", "Dune house"];

export default function Demo() {
  const [step, setStep] = React.useState(-1);
  const [run, setRun] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  const nights = 1 + Math.min(2, Math.max(0, step));
  const held = step >= 3;

  return (
    <AgentCursor
      key={run}
      name="Trip helper"
      steps={STEPS}
      playing={playing}
      onStep={setStep}
      onDone={() => setPlaying(false)}
      className="w-full max-w-sm"
    >
      <Panel className="space-y-5 p-6">
        <div>
          <p className="mt-0 mb-2 text-[13px] text-muted-foreground">Where</p>
          <div className="grid grid-cols-3 gap-1.5">
            {PLACES.map((place) => (
              <span
                key={place}
                data-agent={place === "Lake cabin" ? "place" : undefined}
                className={`rounded-xl px-2 py-2.5 text-center text-[13px] font-medium transition-colors ${
                  step >= 0 && place === "Lake cabin" ? "tactile bg-key text-key-fg" : "bg-accent"
                }`}
              >
                {place}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="m-0 text-[13px] text-muted-foreground">Nights</p>
          <p className="m-0 flex items-center gap-1 rounded-xl bg-accent p-1 font-medium tabular-nums">
            <span className="grid size-7 place-items-center"><MinusIcon weight="bold" className="size-3.5" /></span>
            <span className="w-6 text-center">{nights}</span>
            <span data-agent="more" className="grid size-7 place-items-center rounded-lg bg-bg"><PlusIcon weight="bold" className="size-3.5" /></span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-lg font-semibold tracking-tight tabular-nums">${nights * 90}</span>
          {held && !playing ? (
            <Btn
              onClick={() => {
                setStep(-1);
                setPlaying(true);
                setRun(run + 1);
              }}
            >
              Watch again
            </Btn>
          ) : (
            <span data-agent="book" className="inline-flex h-9 items-center gap-2 rounded-xl tactile bg-key text-key-fg px-4 text-[13px] font-medium">
              {held ? <Mark state="done" className="size-4" /> : null}
              {held ? "Held until 6 PM" : "Hold it"}
            </span>
          )}
        </div>
      </Panel>
    </AgentCursor>
  );
}
