"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MicrophoneIcon, StopIcon } from "@phosphor-icons/react";

import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DictationButtonProps {
  /** Opens the wave and starts the clock. */
  listening: boolean;
  /** Called when the button is pressed. */
  onListeningChange: (listening: boolean) => void;
  /** How loud it is right now, 0 to 1. Asked about 20 times a second. See useMicLevel. */
  level: () => number;
  className?: string;
}

const BARS = 26;

/** A microphone that opens up into your voice. Press again to stop. */
export function DictationButton({ listening, onListeningChange, level, className }: DictationButtonProps) {
  const reduced = useReducedMotion();
  const [seconds, setSeconds] = React.useState(0);
  const bars = React.useRef<HTMLSpanElement>(null);

  // New sound comes in on the right and walks left, so the wave is a record of what was said.
  React.useEffect(() => {
    if (!listening) return;
    const past = new Array<number>(BARS).fill(0);
    const wave = setInterval(() => {
      past.push(Math.min(1, Math.max(0, level())));
      past.shift();
      [...(bars.current?.children ?? [])].forEach((bar, i) => {
        (bar as HTMLElement).style.transform = `scaleY(${0.14 + past[i]! * 0.86})`;
      });
    }, 55);
    const clock = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      clearInterval(wave);
      clearInterval(clock);
      setSeconds(0);
    };
  }, [level, listening]);

  return (
    <motion.button
      type="button"
      data-slot="dictation-button"
      aria-pressed={listening}
      aria-label={listening ? "Stop dictating" : "Dictate"}
      onClick={() => onListeningChange(!listening)}
      initial={false}
      animate={{ width: listening ? 236 : 52 }}
      transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.5, bounce: 0.18 }}
      className={cn(
        "relative flex h-13 max-w-full cursor-pointer items-center overflow-hidden rounded-full border-0 p-0 text-sm font-medium outline-none transition-[background-color,color] duration-200 focus-visible:shadow-[var(--focus-ring)]",
        listening ? "bg-[color-mix(in_oklab,var(--brand)_16%,var(--bg))] text-brand-text" : "bg-accent text-fg hover:bg-line-strong",
        className,
      )}
    >
      <span className="grid size-13 shrink-0 place-items-center">
        <Swap id={listening ? "stop" : "mic"}>
          {listening ? (
            <StopIcon weight="fill" className="size-4.5" aria-hidden="true" />
          ) : (
            <MicrophoneIcon weight="fill" className="size-5" aria-hidden="true" />
          )}
        </Swap>
      </span>
      <AnimatePresence initial={false}>
        {listening ? (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.1 } }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            className="flex w-46 shrink-0 items-center gap-3 pr-5"
          >
            <span
              ref={bars}
              aria-hidden="true"
              className="flex h-7 flex-1 items-center justify-between [mask-image:linear-gradient(90deg,transparent,#000_35%)]"
            >
              {Array.from({ length: BARS }, (_, i) => (
                <span key={i} className="h-full w-[2.5px] scale-y-[0.14] rounded-full bg-current transition-transform duration-75 ease-linear" />
              ))}
            </span>
            <span className="tabular-nums">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}

/** Reads the real microphone while `on` is true. The browser asks for permission the first time. */
export function useMicLevel(on: boolean, onRefused?: () => void) {
  const meter = React.useRef<() => number>(() => 0);
  const refused = React.useEffectEvent(() => onRefused?.());

  React.useEffect(() => {
    if (!on) return;
    let stream: MediaStream | undefined;
    let audio: AudioContext | undefined;
    let gone = false;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(
      (granted) => {
        stream = granted;
        if (gone) return granted.getTracks().forEach((t) => t.stop());
        audio = new AudioContext();
        const reader = audio.createAnalyser();
        reader.fftSize = 512;
        audio.createMediaStreamSource(granted).connect(reader);
        const samples = new Float32Array(reader.fftSize);
        meter.current = () => {
          reader.getFloatTimeDomainData(samples);
          return Math.min(1, Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length) * 6);
        };
      },
      () => refused(),
    );
    return () => {
      gone = true;
      meter.current = () => 0;
      stream?.getTracks().forEach((t) => t.stop());
      void audio?.close();
    };
  }, [on]);

  return React.useCallback(() => meter.current(), []);
}
