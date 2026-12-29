"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { pop, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export type AgentState = "idle" | "listening" | "thinking" | "working" | "asking" | "done";

export interface AgentStatusProps {
  /** Which shape and words to show. */
  state: AgentState;
  /** Replaces the default words for the state. */
  label?: string;
  /** Second line. The pill grows to hold it. */
  detail?: string;
  /** Buttons, for when it needs an answer. */
  children?: React.ReactNode;
  className?: string;
}

const WORDS: Record<AgentState, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  working: "Working on it",
  asking: "Needs you",
  done: "Done",
};

/* Where the four dots sit in each state. Same dots every time, so one state turns into the next. */
const SHAPES: Record<AgentState, { x: number; y: number; w: number; h: number }[]> = {
  idle: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, w: 8, h: 8 })),
  listening: [-7.5, -2.5, 2.5, 7.5].map((x, i) => ({ x, y: 0, w: 3, h: i % 3 ? 16 : 9 })),
  thinking: [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([x, y]) => ({ x: x!, y: y!, w: 5, h: 5 })),
  working: [-7.5, -2.5, 2.5, 7.5].map((x) => ({ x, y: 0, w: 4, h: 4 })),
  asking: [
    { x: 0, y: -3, w: 4, h: 10 },
    { x: 0, y: -3, w: 4, h: 10 },
    { x: 0, y: 6, w: 4, h: 4 },
    { x: 0, y: 6, w: 4, h: 4 },
  ],
  done: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, w: 14, h: 14 })),
};

const TONES: Record<AgentState, string> = {
  idle: "bg-[color-mix(in_srgb,var(--fg)_35%,transparent)]",
  listening: "bg-brand",
  thinking: "bg-brand",
  working: "bg-brand",
  asking: "bg-chart-2",
  done: "bg-success",
};

function Glyph({ state }: { state: AgentState }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className="relative block size-6 shrink-0"
      animate={{ rotate: state === "thinking" && !reduced ? 360 : 0 }}
      transition={
        state === "thinking" && !reduced ? { duration: 1.8, ease: "linear", repeat: Infinity } : { duration: 0 }
      }
    >
      {SHAPES[state].map((s, i) => (
        <motion.span
          key={i}
          initial={false}
          animate={{ x: s.x - s.w / 2, y: s.y - s.h / 2, width: s.w, height: s.h }}
          transition={reduced ? still : pop}
          className="absolute top-1/2 left-1/2"
        >
          <span
            style={{ animationDelay: `${i * 130}ms` }}
            className={cn(
              "block size-full rounded-full transition-colors duration-300 motion-reduce:animate-none",
              TONES[state],
              state === "listening" && "animate-[agent-voice_520ms_ease-in-out_infinite_alternate]",
              state === "working" && "animate-[agent-hop_640ms_ease-in-out_infinite_alternate]",
            )}
          />
        </motion.span>
      ))}
    </motion.span>
  );
}

/** A pill that always says what the agent is up to. The mark reshapes itself, and the pill grows when it needs you. */
export function AgentStatus({ state, label, detail, children, className }: AgentStatusProps) {
  const reduced = useReducedMotion();
  const big = Boolean(detail || children);
  return (
    <motion.div
      layout={!reduced}
      role="status"
      data-slot="agent-status"
      transition={reduced ? still : { type: "spring", duration: 0.45, bounce: 0.18 }}
      style={{ borderRadius: 24 }}
      className={cn(
        "inline-flex max-w-full flex-col bg-bg text-left text-sm text-fg shadow-[var(--shadow-tactile-raised)]",
        big ? "p-4" : "py-2.5 pr-5 pl-3.5",
        className,
      )}
    >
      <style href="agent-status" precedence="low">
        {"@keyframes agent-voice{from{transform:scaleY(.4)}}@keyframes agent-hop{to{transform:translateY(-5px)}}"}
      </style>
      <motion.span layout={reduced ? false : "position"} className="flex items-center gap-3">
        <Glyph state={state} />
        <span className="font-medium">
          <Swap id={label ?? state}>{label ?? WORDS[state]}</Swap>
        </span>
      </motion.span>
      <AnimatePresence mode="popLayout" initial={false}>
        {big ? (
          <motion.span
            key="more"
            layout={reduced ? false : "position"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.08 } }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            className="block pl-9"
          >
            {detail ? <span className="block max-w-64 pt-0.5 text-[13px] text-body">{detail}</span> : null}
            {children ? <span className="flex gap-2 pt-3">{children}</span> : null}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
