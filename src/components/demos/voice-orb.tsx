"use client";

import * as React from "react";

import { Swap } from "@/components/ui/kit";
import { VoiceOrb, type OrbState } from "@/components/ui/voice-orb";

const TALK: { state: OrbState; text: string; ms: number }[] = [
  { state: "listening", text: "What should I cook tonight?", ms: 3400 },
  { state: "thinking", text: "Looking at what you have", ms: 2200 },
  { state: "speaking", text: "You have leeks and eggs, so make a tart. It takes 40 minutes.", ms: 5200 },
  { state: "idle", text: "Press to talk", ms: 0 },
];

/* A sample voice. Pass the level of your own audio here. */
const voice = () => {
  const t = performance.now() / 1000;
  return Math.max(0.05, Math.sin(t * 6.8) * 0.35 + Math.sin(t * 2.9) * 0.3 + 0.3);
};

export default function Demo() {
  const [at, setAt] = React.useState(0);
  const now = TALK[at]!;

  React.useEffect(() => {
    if (!now.ms) return;
    const timer = setTimeout(() => setAt(at + 1), now.ms);
    return () => clearTimeout(timer);
  }, [at, now.ms]);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <button
        type="button"
        aria-label={now.state === "idle" ? "Start talking" : "Stop"}
        onClick={() => setAt(now.state === "idle" ? 0 : 3)}
        className="cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:shadow-[var(--focus-ring)] motion-reduce:active:scale-100"
      >
        <VoiceOrb state={now.state} level={voice} size={240} />
      </button>
      <p aria-live="polite" className="m-0 h-14 text-center text-lg leading-snug font-medium tracking-[-0.01em] text-balance text-fg">
        <Swap id={at}>{now.text}</Swap>
      </p>
    </div>
  );
}
