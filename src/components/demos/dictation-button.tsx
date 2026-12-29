"use client";

import * as React from "react";

import { useTyped } from "@/components/ui/kit";
import { DictationButton } from "@/components/ui/dictation-button";

const SAID =
  "Hi Leo, the samples came in today and the green one is perfect. Could we get forty of them before the end of the month?";

/* A sample voice, so this demo never asks for your microphone. Use useMicLevel for a real one. */
const voice = () => {
  const t = performance.now() / 1000;
  const word = Math.abs(Math.sin(t * 5.2)) * (0.35 + 0.65 * Math.abs(Math.sin(t * 1.7)));
  return word * (0.7 + Math.random() * 0.3);
};
const quiet = () => Math.random() * 0.05;

export default function Demo() {
  const [listening, setListening] = React.useState(true);
  const typed = useTyped(SAID, { play: listening, every: 260 });
  const [kept, setKept] = React.useState("");
  const text = listening ? typed.text : kept;

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8">
      <p aria-live="polite" className="m-0 min-h-24 w-full text-center text-xl leading-snug font-medium tracking-[-0.015em] text-balance text-fg">
        {text || <span className="text-muted">{listening ? "Go ahead" : "Press the microphone and talk"}</span>}
      </p>
      <DictationButton
        listening={listening}
        onListeningChange={(on) => {
          setKept(on ? "" : typed.text);
          setListening(on);
        }}
        level={typed.done ? quiet : voice}
      />
    </div>
  );
}
