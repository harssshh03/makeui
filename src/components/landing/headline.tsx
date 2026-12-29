"use client";

import * as React from "react";

import { useTheme } from "@/components/theme-toggle";
import { VoiceOrb } from "@/components/ui/voice-orb";
import { cn } from "@/lib/utils";

const STARS = [
  [12, 30], [22, 62], [33, 24], [42, 52], [20, 84], [50, 80], [56, 34],
] as const;
const slide = "transition-[translate,background-color,opacity] duration-500 ease-[cubic-bezier(.34,1.35,.64,1)] motion-reduce:transition-none";

/** Day and night for the whole site. Drawn against its own height, so it grows with the headline. */
function Sky() {
  const { dark, set } = useTheme();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      data-theme-switch=""
      onClick={() => set(!dark)}
      style={{ backgroundColor: dark ? "#2a3160" : "#8fd0ff" }}
      className={cn(
        "relative mx-[.06em] inline-block h-[.8em] w-[1.72em] -translate-y-[.04em] cursor-pointer overflow-hidden rounded-full border-0 p-0 align-middle shadow-[inset_0_.02em_.06em_rgb(0_0_0/.16)] outline-none [container-type:size] active:scale-[0.97]",
        "transition-[background-color,scale,box-shadow] duration-500 focus-visible:shadow-[inset_0_0_0_.05em_rgb(255_255_255/.7)] motion-reduce:transition-none",
      )}
    >
      {STARS.map(([x, y], i) => (
        <span
          key={x}
          style={{ left: `${x}%`, top: `${y}%`, transitionDelay: dark ? `${100 + i * 40}ms` : "0ms" }}
          className={cn("absolute size-[4cqh] rounded-full bg-white transition-opacity duration-300", !dark && "opacity-0")}
        />
      ))}
      <span className={cn("absolute right-[20cqh] bottom-0 h-[38cqh] w-[100cqh] rounded-t-full bg-white before:absolute before:-top-[16cqh] before:left-[24cqh] before:size-[46cqh] before:rounded-full before:bg-white before:content-['']", slide, dark && "translate-x-[25cqh] translate-y-[75cqh]")} />
      <span className={cn("absolute top-[10cqh] left-0 size-[80cqh] rounded-full shadow-[0_3cqh_10cqh_rgb(0_0_0/.2)]", slide, dark ? "translate-x-[125cqh] bg-[#e9e6da]" : "translate-x-[10cqh] bg-[#ffcf4a]")}>
        {["top-[15cqh] left-[20cqh] size-[17cqh]", "top-[38cqh] left-[42cqh] size-[24cqh]", "top-[46cqh] left-[14cqh] size-[12cqh]"].map((spot) => (
          <span key={spot} className={cn("absolute rounded-full bg-black/10 transition-opacity duration-300", spot, !dark && "opacity-0")} />
        ))}
      </span>
    </button>
  );
}

const voice = () => {
  const t = performance.now() / 1000;
  return Math.abs(Math.sin(t * 5.2)) * (0.25 + 0.6 * Math.abs(Math.sin(t * 1.7)));
};

/** Listens for a moment, then has something to say. */
function Orb() {
  const [state, setState] = React.useState<"idle" | "listening" | "speaking">("idle");
  React.useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState(state === "listening" ? "speaking" : "idle"), state === "listening" ? 1400 : 2600);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button
      type="button"
      aria-label="Talk to the voice"
      onClick={() => setState(state === "idle" ? "listening" : "idle")}
      className="mx-[-.02em] inline-block size-[1.12em] -translate-y-[.05em] cursor-pointer rounded-full border-0 bg-transparent p-0 align-middle leading-none outline-none transition-[scale] duration-200 hover:scale-106 focus-visible:scale-112 active:scale-96 motion-reduce:transform-none"
    >
      <VoiceOrb state={state} level={voice} size={104} className="size-full!" />
    </button>
  );
}

const KNOB = 0.6;
const LONG = 2.6;

/** The first sentence of the site. The parts in it are real, and the slider sets the weight of the words around it. */
export function Headline() {
  const [value, setValue] = React.useState(55);
  return (
    <h1 style={{ fontWeight: 300 + value * 4.5 }} className="display m-0 text-[clamp(2.65rem,7.3vw,6rem)] !leading-[1.06] text-fg">
      <span className="rise lg:block">
        Switches <Sky /> that click,{" "}
      </span>
      <span className="rise lg:block" style={{ "--i": 1 } as React.CSSProperties}>
        sliders{" "}
        <input
          type="range"
          aria-label="Weight of the headline"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          style={{ width: `${LONG}em`, "--at": `${KNOB / 2 + (value / 100) * (LONG - KNOB)}em` } as React.CSSProperties}
          className={cn(
            "mx-[.06em] inline-block h-[.8em] -translate-y-[.04em] cursor-grab touch-pan-y appearance-none rounded-full bg-transparent p-0 align-middle outline-none active:cursor-grabbing",
            "[&::-webkit-slider-runnable-track]:h-[.18em] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--brand)_var(--at),var(--line-strong)_var(--at))]",
            "[&::-webkit-slider-thumb]:-mt-[.21em] [&::-webkit-slider-thumb]:size-[.6em] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_.02em_.05em_rgb(0_0_0/.14),0_.08em_.22em_rgb(0_0_0/.2)] [&::-webkit-slider-thumb]:transition-[scale] active:[&::-webkit-slider-thumb]:scale-92 focus-visible:[&::-webkit-slider-thumb]:scale-112",
            "[&::-moz-range-track]:h-[.18em] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-line-strong [&::-moz-range-progress]:h-[.18em] [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-brand [&::-moz-range-thumb]:size-[.6em] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white",
          )}
        />{" "}
        that glide,{" "}
      </span>
      <span className="rise lg:block" style={{ "--i": 2 } as React.CSSProperties}>
        a voice <Orb /> that listens
        {/* The paper plane is the full stop. It waits here until you scroll. */}
        <span data-plane="" className="ml-[.14em] inline-block h-[.4em] w-[.62em] align-baseline" />
      </span>
    </h1>
  );
}
