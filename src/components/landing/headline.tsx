"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { useTheme } from "@/components/theme-toggle";
import { VoiceOrb } from "@/components/ui/voice-orb";
import { cn } from "@/lib/utils";

const STARS = [
  [12, 30], [22, 62], [33, 24], [42, 52], [20, 84], [50, 80], [56, 34],
] as const;
const slide = "transition-[translate,background-color,opacity] duration-500 ease-[cubic-bezier(.34,1.35,.64,1)] motion-reduce:transition-none";

/** Day and night for the whole site. Drawn against its own height, so it grows with the headline. */
function Sky({ onFlip }: { onFlip: () => void }) {
  const { dark, set } = useTheme();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      data-theme-switch=""
      onClick={() => {
        set(!dark);
        onFlip();
      }}
      style={{ backgroundColor: dark ? "#2a3160" : "#8fd0ff" }}
      className={cn(
        "group/sky relative mx-[.1em] inline-block h-[.78em] w-[1.56em] -translate-y-[.05em] cursor-pointer overflow-hidden rounded-full border-0 p-0 align-middle shadow-[inset_0_.02em_.06em_rgb(0_0_0/.14)] outline-none [container-type:size] active:scale-[0.95]",
        "transition-[background-color,scale,box-shadow] duration-500 focus-visible:shadow-[inset_0_0_0_.05em_rgb(255_255_255/.7)] motion-reduce:transition-none",
      )}
    >
      {STARS.map(([x, y], i) => (
        <span
          key={x}
          style={{ left: `${x}%`, top: `${y}%`, transitionDelay: dark ? `${100 + i * 40}ms` : "0ms" }}
          className={cn("absolute size-[5cqh] rounded-full bg-white transition-opacity duration-300", !dark && "opacity-0")}
        />
      ))}
      <span className={cn("absolute right-[14cqh] bottom-0 h-[36cqh] w-[92cqh] rounded-t-full bg-white before:absolute before:-top-[15cqh] before:left-[22cqh] before:size-[44cqh] before:rounded-full before:bg-white before:content-['']", slide, dark ? "translate-x-[25cqh] translate-y-[75cqh]" : "group-hover/sky:translate-x-[7cqh]")} />
      {/* It leans towards the other side when you point at it. */}
      <span className={cn("absolute top-[10cqh] left-0 size-[80cqh] rounded-full shadow-[0_3cqh_10cqh_rgb(0_0_0/.18)]", slide, dark ? "translate-x-[110cqh] bg-[#e9e6da] group-hover/sky:translate-x-[101cqh]" : "translate-x-[10cqh] bg-[#ffcf4a] group-hover/sky:translate-x-[19cqh]")}>
        {["top-[15cqh] left-[20cqh] size-[17cqh]", "top-[38cqh] left-[42cqh] size-[24cqh]", "top-[46cqh] left-[14cqh] size-[12cqh]"].map((spot) => (
          <span key={spot} className={cn("absolute rounded-full bg-black/10 transition-opacity duration-300", spot, !dark && "opacity-0")} />
        ))}
      </span>
    </button>
  );
}

type Talk = "idle" | "listening" | "speaking";

const voice = () => {
  const t = performance.now() / 1000;
  return Math.abs(Math.sin(t * 5.2)) * (0.25 + 0.6 * Math.abs(Math.sin(t * 1.7)));
};

/** Listens for a moment, then has something to say. The sphere itself is as tall as the switch above it. */
function Orb({ state, onPress }: { state: Talk; onPress: () => void }) {
  return (
    <button
      type="button"
      aria-label="Talk to the voice"
      aria-pressed={state !== "idle"}
      onClick={onPress}
      className="-mx-[.04em] inline-block size-[1.06em] -translate-y-[.05em] cursor-pointer rounded-full border-0 bg-transparent p-0 align-middle leading-none outline-none transition-[scale] duration-200 hover:scale-106 focus-visible:scale-112 active:scale-94 motion-reduce:transform-none"
    >
      <VoiceOrb state={state} level={voice} size={72} className="size-full!" />
    </button>
  );
}

/** A word whose letters can move one after the other. It is read out as one word. */
function Letters({ children, each }: { children: string; each: (i: number) => React.ComponentProps<typeof motion.span> }) {
  return (
    <span className="inline-block whitespace-nowrap">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {[...children].map((letter, i) => (
          <motion.span key={i} className="inline-block" {...each(i)}>
            {letter}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

/** The first sentence of the site. Both parts in it are real, and the words answer when you use them. */
export function Headline() {
  const reduced = useReducedMotion();
  const [flips, setFlips] = React.useState(0);
  const [talk, setTalk] = React.useState<Talk>("idle");
  React.useEffect(() => {
    if (talk === "idle") return;
    const timer = setTimeout(() => setTalk(talk === "listening" ? "speaking" : "idle"), talk === "listening" ? 1400 : 2600);
    return () => clearTimeout(timer);
  }, [talk]);

  return (
    <h1 className="display m-0 text-[clamp(2.05rem,5.2vw,3.5rem)] !leading-[1.16] text-fg">
      <span className="rise block">
        Switches <Sky onFlip={() => setFlips((n) => n + 1)} /> that{" "}
        {/* Every flip runs through the letters like fingers over keys. */}
        <Letters
          key={flips}
          each={(i) => ({
            animate: flips && !reduced ? { y: ["0em", "0.09em", "0em"] } : undefined,
            transition: { duration: 0.26, delay: i * 0.035, ease: "easeOut" },
          })}
        >
          click,
        </Letters>
      </span>
      <span className="rise block" style={{ "--i": 1 } as React.CSSProperties}>
        a voice <Orb state={talk} onPress={() => setTalk(talk === "idle" ? "listening" : "idle")} /> that{" "}
        <span className="whitespace-nowrap">
          <Letters
            each={(i) => ({
              animate: talk !== "idle" && !reduced ? { y: ["0em", "-0.08em", "0em"] } : { y: "0em" },
              transition: talk !== "idle" && !reduced ? { duration: 0.8, delay: i * 0.07, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 },
            })}
          >
            listens
          </Letters>
          {/* The paper plane is the full stop. It waits here until you scroll. */}
          <span data-plane="" className="ml-[.2em] inline-block h-[.42em] w-[.6em] align-baseline" />
        </span>
      </span>
    </h1>
  );
}
