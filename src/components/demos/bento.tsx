"use client";

import * as React from "react";
import { MapPinIcon, MicrophoneIcon, WifiHighIcon, WifiSlashIcon } from "@phosphor-icons/react";

import { Bento } from "@/components/ui/bento";
import { Face, Swap, Toggle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

/** Pull the plug and the notes pile up. Plug it in and they go. */
function Signal() {
  const [on, setOn] = React.useState(false);
  const [waiting, setWaiting] = React.useState(3);
  React.useEffect(() => {
    if (!on || !waiting) return;
    const timer = setTimeout(() => setWaiting(waiting - 1), 450);
    return () => clearTimeout(timer);
  }, [on, waiting]);
  return (
    <div className="flex w-full max-w-72 items-center gap-3 rounded-2xl bg-bg p-4 shadow-[var(--shadow-tactile-surface)]">
      <span className={cn("grid size-10 place-items-center rounded-xl transition-colors", on ? "bg-success/14 text-success" : "bg-accent text-muted-foreground")}>
        <Swap id={on ? "on" : "off"}>{on ? <WifiHighIcon weight="bold" className="size-5" /> : <WifiSlashIcon weight="bold" className="size-5" />}</Swap>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">Signal</span>
        <span aria-live="polite" className="block text-[13px] text-muted-foreground tabular-nums">
          {waiting ? `${waiting} notes waiting` : "All sent"}
        </span>
      </span>
      <Toggle
        on={on}
        label="Signal"
        onChange={(next) => {
          setOn(next);
          if (!next) setWaiting(3);
        }}
      />
    </div>
  );
}

const WAVE = [0.3, 0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8, 0.5, 0.9, 0.35, 0.6, 0.75, 0.4, 0.55, 0.3];

function Voice() {
  const [held, setHeld] = React.useState(false);
  return (
    <button
      type="button"
      aria-label="Hold to talk"
      onPointerDown={() => setHeld(true)}
      onPointerUp={() => setHeld(false)}
      onPointerLeave={() => setHeld(false)}
      onKeyDown={(e) => e.key === " " && setHeld(true)}
      onKeyUp={() => setHeld(false)}
      className="flex h-14 w-full max-w-44 cursor-pointer touch-none items-center gap-3 rounded-full border-0 bg-bg pr-5 pl-2 text-fg shadow-[var(--shadow-tactile-surface)] outline-none select-none focus-visible:shadow-[var(--focus-ring)]"
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full transition-colors", held ? "bg-brand text-white" : "bg-accent")}>
        <MicrophoneIcon weight="fill" className="size-4.5" />
      </span>
      <span aria-hidden="true" className="flex h-6 flex-1 items-center justify-between">
        {WAVE.map((h, i) => (
          <span key={i} style={{ height: held ? `${h * 100}%` : "4px", transitionDelay: `${i * 14}ms` }} className={cn("w-0.5 rounded-full transition-[height,background-color] duration-300", held ? "bg-brand" : "bg-line-strong")} />
        ))}
      </span>
    </button>
  );
}

const PINS = [
  ["18%", "58%", "Spring"],
  ["44%", "34%", "Two herons"],
  ["72%", "62%", "Broken gate"],
  ["86%", "28%", "Good view"],
] as const;

function Places() {
  const [on, setOn] = React.useState(1);
  return (
    <div className="relative size-full bg-[url(/images/nature/hills-640.avif)] bg-cover bg-center">
      {PINS.map(([left, top, name], i) => (
        <button
          key={name}
          type="button"
          onClick={() => setOn(i)}
          onPointerEnter={() => setOn(i)}
          style={{ left, top }}
          className={cn("absolute flex h-7 -translate-1/2 cursor-pointer items-center gap-1 rounded-full border-0 text-xs font-medium whitespace-nowrap text-[#1b1b1f] outline-none transition-[padding,background-color] duration-200", on === i ? "z-10 bg-white px-2.5" : "bg-white/70 px-1.5")}
        >
          <MapPinIcon weight="fill" className="size-4 text-[#5a5ee8]" />
          {on === i ? name : <span className="sr-only">{name}</span>}
        </button>
      ))}
    </div>
  );
}

export default function Demo() {
  return (
    <Bento
      title="Everything a paper notebook cannot do"
      boxes={[
        { wide: true, title: "It waits for a signal", text: "Write as much as you like. It leaves when it can.", show: <Signal /> },
        { title: "Hold and talk", text: "For when your hands are full.", show: <Voice /> },
        {
          title: "One notebook, three people",
          text: "You see who wrote what.",
          show: (
            <div className="flex -space-x-2.5">
              {["Asha Rao", "Leo Martin", "Sofia Lind"].map((n) => (
                <Face key={n} name={n} className="size-14 text-base" />
              ))}
            </div>
          ),
        },
        { wide: true, bleed: true, title: "It remembers the place", text: "Point at a pin to see what you wrote there.", show: <Places /> },
      ]}
    />
  );
}
