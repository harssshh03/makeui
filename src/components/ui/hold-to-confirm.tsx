"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface HoldToConfirmProps {
  /** Words at rest: "Hold to delete". */
  label: string;
  /** Words once it is done. */
  doneLabel?: string;
  onConfirm: () => void;
  /** How long to hold, in seconds. */
  seconds?: number;
  icon?: React.ReactNode;
  className?: string;
}

/** Fills while you hold. Let go early and it drains, and nothing has happened. Works with the space bar too. */
export function HoldToConfirm({ label, doneLabel = "Done", onConfirm, seconds = 1.2, icon, className }: HoldToConfirmProps) {
  const [state, setState] = React.useState<"idle" | "holding" | "done">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    if (state !== "idle") return;
    setState("holding");
    timer.current = setTimeout(() => {
      setState("done");
      onConfirm();
      timer.current = setTimeout(() => setState("idle"), 1600);
    }, seconds * 1000);
  };
  const stop = () => {
    if (state !== "holding") return;
    clearTimeout(timer.current);
    setState("idle");
  };
  const words = (
    <span className="flex items-center gap-2">
      {state === "done" ? <CheckIcon weight="bold" className="size-4" /> : icon}
      {state === "done" ? doneLabel : label}
    </span>
  );

  return (
    <button
      type="button"
      data-slot="hold-to-confirm"
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== " " && e.key !== "Enter") return;
        e.preventDefault();
        if (!e.repeat) start();
      }}
      onKeyUp={stop}
      onBlur={stop}
      className={cn(
        "relative h-12 cursor-pointer touch-none overflow-hidden rounded-2xl border-0 bg-accent px-6 text-sm font-medium text-fg outline-none transition-[scale] duration-200 select-none focus-visible:shadow-[var(--focus-ring)]",
        state === "holding" && "scale-[0.97] motion-reduce:scale-100",
        className,
      )}
    >
      {words}
      {/* The same words again in white, uncovered from the left as it fills. */}
      <span
        aria-hidden="true"
        style={{
          clipPath: state === "idle" ? "inset(0 100% 0 0)" : "inset(0 0% 0 0)",
          transition: `clip-path ${state === "holding" ? seconds : 0.22}s ${state === "holding" ? "linear" : "cubic-bezier(.2,0,0,1)"}`,
        }}
        className={cn("absolute inset-0 grid place-items-center text-white transition-colors", state === "done" ? "bg-success text-bg" : "bg-destructive")}
      >
        {words}
      </span>
      <span role="status" className="sr-only">{state === "done" ? doneLabel : ""}</span>
    </button>
  );
}
