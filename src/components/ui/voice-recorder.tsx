"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpIcon, MicrophoneIcon, PauseIcon, PlayIcon, TrashIcon } from "@phosphor-icons/react";

import { Btn, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface VoiceRecorderProps {
  /** Called with the sound and its length in seconds. */
  onSend: (sound: Blob, seconds: number) => void;
  /** Stops by itself after this many seconds. */
  max?: number;
  className?: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const BARS = 34;

/** Any number of sound levels, brought down to a fixed row of bars. */
function squeeze(levels: number[]) {
  return Array.from({ length: BARS }, (_, i) => {
    const part = levels.slice(Math.floor((i / BARS) * levels.length), Math.max(Math.floor((i / BARS) * levels.length) + 1, Math.floor(((i + 1) / BARS) * levels.length)));
    return Math.max(0, ...part);
  });
}

type Take = { sound: Blob; url: string; seconds: number; bars: number[] };

/** Hold the button and talk. Let go to listen back, then send it or throw it away. */
export function VoiceRecorder({ onSend, max = 60, className }: VoiceRecorderProps) {
  const spring = useSettle();
  const [mode, setMode] = React.useState<"rest" | "live" | "check">("rest");
  const [hint, setHint] = React.useState("Hold to record");
  const [levels, setLevels] = React.useState<number[]>([]);
  const [seconds, setSeconds] = React.useState(0);
  const [take, setTake] = React.useState<Take | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [heard, setHeard] = React.useState(0);
  const audio = React.useRef<HTMLAudioElement>(null);
  const holding = React.useRef(false);
  const finish = React.useRef<(() => void) | null>(null);
  React.useEffect(
    () => () => {
      holding.current = false;
      finish.current?.();
    },
    [],
  );
  React.useEffect(() => () => void (take && URL.revokeObjectURL(take.url)), [take]);

  const begin = async () => {
    if (holding.current || mode !== "rest") return;
    holding.current = true;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      holding.current = false;
      return setHint("The microphone is off. Turn it on in the browser");
    }
    // The first time, the browser asks, and the finger is long gone by then.
    if (!holding.current) {
      stream.getTracks().forEach((t) => t.stop());
      return setHint("Ready. Now hold to record");
    }
    const recorder = new MediaRecorder(stream);
    const context = new AudioContext();
    const reader = context.createAnalyser();
    reader.fftSize = 512;
    context.createMediaStreamSource(stream).connect(reader);
    const samples = new Float32Array(reader.fftSize);
    const all: number[] = [];
    const parts: Blob[] = [];
    const start = performance.now();
    const timer = setInterval(() => {
      reader.getFloatTimeDomainData(samples);
      all.push(Math.min(1, Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length) * 6));
      const past = (performance.now() - start) / 1000;
      setLevels(all.slice(-BARS));
      setSeconds(past);
      if (past >= max) finish.current?.();
    }, 60);
    recorder.ondataavailable = (e) => parts.push(e.data);
    recorder.onstop = () => {
      const past = (performance.now() - start) / 1000;
      stream.getTracks().forEach((t) => t.stop());
      void context.close();
      if (past < 0.6) {
        setMode("rest");
        return setHint("Hold it a little longer");
      }
      const sound = new Blob(parts, { type: recorder.mimeType });
      setTake({ sound, url: URL.createObjectURL(sound), seconds: past, bars: squeeze(all) });
      setHeard(0);
      setMode("check");
    };
    finish.current = () => {
      finish.current = null;
      holding.current = false;
      clearInterval(timer);
      if (recorder.state !== "inactive") recorder.stop();
    };
    recorder.start();
    setLevels([]);
    setSeconds(0);
    setMode("live");
  };
  const end = () => {
    holding.current = false;
    finish.current?.();
  };
  const reset = (say: string) => {
    audio.current?.pause();
    setPlaying(false);
    setTake(null);
    setMode("rest");
    setHint(say);
  };
  const live = mode === "live";
  const bars = mode === "check" ? take!.bars : [...Array<number>(Math.max(0, BARS - levels.length)).fill(0), ...levels];
  const share = take ? heard / take.seconds : 0;

  return (
    <div data-slot="voice-recorder" className={cn("flex w-full max-w-sm flex-col items-center gap-4 text-sm text-fg", className)}>
      <div className="flex h-16 w-full items-center gap-2 rounded-[22px] bg-bg p-2 shadow-[var(--shadow-tactile-surface)]">
        {mode === "check" ? (
          <Btn size="icon" aria-label={playing ? "Pause" : "Listen"} onClick={() => (playing ? audio.current?.pause() : void audio.current?.play())} className="size-12 rounded-2xl">
            <Swap id={playing ? "pause" : "play"}>{playing ? <PauseIcon weight="fill" className="size-4" /> : <PlayIcon weight="fill" className="size-4" />}</Swap>
          </Btn>
        ) : null}
        <div aria-hidden="true" className={cn("flex h-10 min-w-0 flex-1 items-center justify-between", mode !== "check" && "pl-4")}>
          {bars.map((v, i) => (
            <span key={i} style={{ transform: `scaleY(${0.1 + v * 0.9})` }} className={cn("h-full w-[3px] rounded-full transition-[background-color] duration-150", live && v ? "bg-brand" : mode === "check" && i / BARS < share ? "bg-brand" : "bg-line-strong")} />
          ))}
        </div>
        <span role="timer" className={cn("w-12 text-center text-[13px] tabular-nums", live ? "text-fg" : "text-muted-foreground")}>
          {clock(mode === "check" ? (heard > 0 ? heard : take!.seconds) : live ? seconds : 0)}
        </span>
      </div>
      <div className="grid h-14 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {mode === "check" ? (
            <motion.div key="check" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring} className="flex gap-2">
              <Btn onClick={() => reset("Gone. Hold to record")} className="h-11 bg-bg px-5">
                <TrashIcon weight="bold" className="size-4" />
                Throw away
              </Btn>
              <Btn
                tone="solid"
                onClick={() => {
                  onSend(take!.sound, take!.seconds);
                  reset("Sent. Hold to record");
                }}
                className="h-11 px-5"
              >
                <ArrowUpIcon weight="bold" className="size-4" />
                Send
              </Btn>
            </motion.div>
          ) : (
            <motion.button
              key="hold"
              type="button"
              aria-label="Hold to record"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: live ? 1.14 : 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={spring}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                void begin();
              }}
              onPointerUp={end}
              onPointerCancel={end}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key !== " " && e.key !== "Enter") return;
                e.preventDefault();
                if (!e.repeat) void begin();
              }}
              onKeyUp={(e) => (e.key === " " || e.key === "Enter") && end()}
              onBlur={end}
              className={cn("grid size-14 cursor-pointer touch-none place-items-center rounded-full border-0 p-0 text-white outline-none transition-[background-color] duration-200 select-none focus-visible:shadow-[var(--focus-ring)]", live ? "bg-destructive" : "bg-brand")}
            >
              <MicrophoneIcon weight="fill" className="size-6" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <p role="status" className="m-0 h-5 text-[13px] text-muted-foreground">
        <Swap id={live ? "live" : mode === "check" ? "check" : hint}>{live ? "Let go to stop" : mode === "check" ? "How was that?" : hint}</Swap>
      </p>
      {take ? (
        <audio
          ref={audio}
          src={take.url}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setHeard(0)}
          onTimeUpdate={(e) => setHeard(e.currentTarget.ended ? 0 : e.currentTarget.currentTime)}
          className="hidden"
        />
      ) : null}
    </div>
  );
}
