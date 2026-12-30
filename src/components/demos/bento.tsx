"use client";

import * as React from "react";
import { LaptopIcon, MapPinIcon, MicrophoneIcon, WifiHighIcon, WifiSlashIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Bento } from "@/components/ui/bento";
import { Face, pop, still, Swap, Toggle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

const NOTES = ["Upper gate", "Two herons", "4 degrees"];

/** Without a signal the notes pile up. Switch it on, and they fly home one by one. */
function Signal() {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(false);
  const [waiting, setWaiting] = React.useState(NOTES.length);
  /** How far it is to the computer, and which pile this is. */
  const [far, setFar] = React.useState(0);
  const [pile, setPile] = React.useState(0);
  React.useEffect(() => {
    if (!on || !waiting) return;
    const timer = setTimeout(() => setWaiting(waiting - 1), waiting === NOTES.length ? 250 : 420);
    return () => clearTimeout(timer);
  }, [on, waiting]);
  const home = NOTES.length - waiting;
  return (
    <div ref={box} className="relative h-full w-full max-w-96">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-11 top-2 h-16 w-[calc(100%-5.5rem)] overflow-visible">
        <path d="M0 34C24 2 76 2 100 34" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className={cn("transition-[stroke] duration-300", on ? "stroke-success" : "stroke-line-strong")} />
      </svg>
      {NOTES.map((note, i) => {
        const flown = i >= waiting;
        return (
          <motion.div
            key={`${pile}-${i}`}
            initial={reduced || !pile ? false : { y: -26, opacity: 0, rotate: 0 }}
            animate={flown ? { x: [0, far * 0.5, far], y: [0, -40, 0], scale: [1, 0.8, 0.3], opacity: [1, 1, 0], rotate: 0 } : { x: 0, y: i * -7, scale: 1, opacity: 1, rotate: [-5, 4, -1][i] }}
            transition={reduced ? still : flown ? { duration: 0.55, ease: [0.5, 0, 0.4, 1] } : { ...pop, delay: i * 0.07 }}
            className="absolute top-13 left-0 w-22"
          >
            <span className="block rounded-xl bg-bg px-2.5 py-2 text-xs font-medium whitespace-nowrap shadow-[var(--shadow-tactile-raised)] transition-[translate,rotate] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] group-hover/box:-translate-y-(--up) motion-reduce:transition-none" style={{ "--up": `${i * 4}px` } as React.CSSProperties}>
              {note}
              <span className="mt-1.5 block h-1 w-4/5 rounded-full bg-accent" />
            </span>
          </motion.div>
        );
      })}
      <motion.span key={`home-${home}`} initial={reduced || !home ? false : { scale: 1 }} animate={{ scale: home && !reduced ? [1, 1.14, 1] : 1 }} transition={{ duration: 0.35, delay: 0.42 }} className="absolute top-11 right-0 grid size-16 place-items-center rounded-[20px] bg-bg shadow-[var(--shadow-tactile-surface)]">
        <LaptopIcon className="size-7 text-body" />
        <AnimatePresence>
          {home ? (
            <motion.span key="count" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={reduced ? still : { ...pop, delay: 0.4 }} className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-success text-xs font-semibold text-bg tabular-nums">
              {home}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.span>
      <span className="absolute top-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-center">
        <Toggle
          on={on}
          label="Signal"
          onChange={(next) => {
            setFar((box.current?.offsetWidth ?? 300) - 76);
            setOn(next);
            if (next) return;
            setPile(pile + 1);
            setWaiting(NOTES.length);
          }}
        />
        <span className={cn("flex items-center gap-1 text-[13px] whitespace-nowrap transition-colors", on ? "text-success" : "text-muted-foreground")}>
          <Swap id={on ? "on" : "off"}>{on ? <WifiHighIcon weight="bold" className="size-4" /> : <WifiSlashIcon weight="bold" className="size-4" />}</Swap>
          <span aria-live="polite" className="tabular-nums">{waiting ? `${waiting} waiting` : "All sent"}</span>
        </span>
      </span>
    </div>
  );
}

const WAVE = [0.3, 0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8, 0.5, 0.9, 0.35, 0.6, 0.75, 0.4, 0.55, 0.3];
const SAID = "Fog is coming in fast from the lake".split(" ");

/** While you hold it, it listens, and the words come up as you go. */
function Voice() {
  const reduced = useReducedMotion();
  const [held, setHeld] = React.useState(false);
  const [beat, setBeat] = React.useState(0);
  React.useEffect(() => {
    if (!held) return;
    const timer = setInterval(() => setBeat((n) => n + 1), 130);
    return () => clearInterval(timer);
  }, [held]);
  const start = () => {
    if (held) return;
    setBeat(0);
    setHeld(true);
  };
  const words = Math.min(SAID.length, Math.floor(beat / 2));
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <p aria-live="polite" className="m-0 flex min-h-11 max-w-52 flex-wrap content-end justify-center gap-x-1 text-center text-[15px] leading-snug font-medium">
        {words ? (
          SAID.slice(0, words).map((word, i) => (
            <motion.span key={word} initial={reduced ? false : { opacity: 0, y: 8, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={pop} className={cn(held && i === words - 1 && "text-brand-text")}>
              {word}
            </motion.span>
          ))
        ) : (
          <span className="font-normal text-muted-foreground">{held ? "Listening" : "Press and hold"}</span>
        )}
      </p>
      <button
        type="button"
        aria-label="Hold to talk"
        onPointerDown={start}
        onPointerUp={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => {
          if (e.key !== " ") return;
          e.preventDefault();
          start();
        }}
        onKeyUp={() => setHeld(false)}
        onBlur={() => setHeld(false)}
        className="flex h-14 w-full max-w-48 cursor-pointer touch-none items-center gap-3 rounded-full border-0 bg-bg pr-5 pl-2 text-fg shadow-[var(--shadow-tactile-surface)] outline-none select-none transition-[scale] duration-200 focus-visible:shadow-[var(--focus-ring)] active:scale-[0.97]"
      >
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-300 ease-[cubic-bezier(.3,1.7,.5,1)] group-hover/box:scale-108 motion-reduce:transition-none", held ? "bg-key text-key-fg" : "bg-accent")}>
          <MicrophoneIcon weight="fill" className="size-4.5" />
        </span>
        <span aria-hidden="true" className="flex h-7 flex-1 items-center justify-between">
          {WAVE.map((h, i) => (
            <span key={i} style={{ height: held ? `${WAVE[(i * 7 + (reduced ? 0 : beat * 5)) % WAVE.length]! * 100}%` : `${4 + h * 5}px` }} className={cn("w-0.5 rounded-full transition-[height,background-color] duration-150", held ? "bg-brand" : "bg-line-strong")} />
          ))}
        </span>
      </button>
    </div>
  );
}

const PEOPLE = [
  { name: "Asha Rao", said: "Two herons by the bank" },
  { name: "Leo Martin", said: "The upper gate is broken" },
  { name: "Sofia Lind", said: "Good view, bring lunch" },
];

/** They make room when you come near, and tell you who wrote what. */
function People() {
  const [on, setOn] = React.useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex">
        {PEOPLE.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-label={`What ${name} wrote`}
            aria-pressed={on === i}
            onPointerEnter={() => setOn(i)}
            onFocus={() => setOn(i)}
            onClick={() => setOn(i)}
            className="cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none transition-[margin,translate] duration-400 ease-[cubic-bezier(.3,1.6,.5,1)] not-first:-ml-3 group-hover/box:not-first:ml-1 hover:-translate-y-1.5 focus-visible:-translate-y-1.5 motion-reduce:transition-none"
          >
            <Face name={name} className="size-14 text-base" />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="m-0 h-9 rounded-full bg-bg px-4 text-[13px] leading-9 whitespace-nowrap shadow-[var(--shadow-tactile-surface)]">
        <Swap id={String(on)}>{PEOPLE[on]!.said}</Swap>
      </p>
    </div>
  );
}

const PINS = [
  { x: 18, y: 74, name: "Spring", at: "6:15" },
  { x: 40, y: 58, name: "Two herons", at: "7:40" },
  { x: 64, y: 78, name: "Broken gate", at: "9:05" },
  { x: 82, y: 56, name: "Good view", at: "11:20" },
];

/** The land follows the pin you choose. */
function Places() {
  const reduced = useReducedMotion();
  const [on, setOn] = React.useState(1);
  const pin = PINS[on]!;
  return (
    <div className="relative size-full overflow-hidden">
      <motion.div initial={false} animate={{ x: `${(50 - pin.x) * 0.16}%`, y: `${(50 - pin.y) * 0.2}%` }} transition={reduced ? still : { type: "spring", duration: 0.9, bounce: 0.1 }} className="absolute -inset-[10%] bg-[url(/images/nature/hills-1600.avif)] bg-cover bg-center">
        {PINS.map((p, i) => (
          <button
            key={p.name}
            type="button"
            aria-pressed={on === i}
            onClick={() => setOn(i)}
            onPointerEnter={() => setOn(i)}
            onFocus={() => setOn(i)}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={cn("absolute flex h-10 -translate-x-1/2 -translate-y-full cursor-pointer flex-col items-center border-0 bg-transparent p-0 text-[#1b1b1f] outline-none", on === i && "z-10")}
          >
            <AnimatePresence initial={false}>
              {on === i ? (
                <motion.span key="tag" initial={reduced ? false : { opacity: 0, scale: 0.7, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.1 } }} transition={pop} className="absolute bottom-full mb-1 flex origin-bottom items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-[0_6px_18px_-6px_rgb(20_20_50/.4)]">
                  {p.name}
                  <span className="font-normal text-[#6b6b76] tabular-nums">{p.at}</span>
                </motion.span>
              ) : (
                <span className="sr-only">{p.name}</span>
              )}
            </AnimatePresence>
            <MapPinIcon weight="fill" style={{ transitionDelay: `${i * 40}ms` }} className={cn("origin-bottom drop-shadow-[0_2px_3px_rgb(20_20_50/.35)] transition-[width,height,color,translate] duration-300 ease-[cubic-bezier(.3,1.7,.5,1)] group-hover/box:-translate-y-1 motion-reduce:transition-none", on === i ? "mt-0 size-10 text-[#5c60e4]" : "mt-3 size-7 text-white")} />
          </button>
        ))}
      </motion.div>
    </div>
  );
}

export default function Demo() {
  return (
    <Bento
      title="Everything a paper notebook cannot do"
      boxes={[
        { wide: true, title: "It waits for a signal", text: "Write as much as you like. Switch the signal on and it all goes home.", show: <Signal /> },
        { title: "Hold and talk", text: "For when your hands are full.", show: <Voice /> },
        { title: "One notebook, three people", text: "You see who wrote what.", show: <People /> },
        { wide: true, bleed: true, title: "It remembers the place", text: "Point at a pin to see what you wrote there.", show: <Places /> },
      ]}
    />
  );
}
