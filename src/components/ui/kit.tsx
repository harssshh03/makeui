"use client";

/*
 * Small shared parts: one panel, one button, one status mark, one way to move.
 * Installed along with any piece that needs them.
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, PauseIcon, XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

/** Things that move: quick, and they stop where they should. */
export const settle = { type: "spring", duration: 0.35, bounce: 0 } as const;
/** Good news: a little past the mark, then back. */
export const pop = { type: "spring", duration: 0.45, bounce: 0.35 } as const;
export const still = { duration: 0 } as const;

/** For anything that scrolls: a thin, light bar without arrows, darker when you point at it. Put it beside `overflow-auto`. */
export const scrolls =
  "[&::-webkit-scrollbar]:size-2.5 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-corner]:bg-transparent [&::-webkit-scrollbar-track:horizontal]:mx-3 [&::-webkit-scrollbar-track:vertical]:my-3 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-3 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-fg/16 [&::-webkit-scrollbar-thumb]:bg-clip-content [&::-webkit-scrollbar-thumb:hover]:bg-fg/40";
/** A soft colour with a thin edge, light along its top and a shadow in its own colour. Set `--c` to the colour. */
export const gloss =
  "border-[1.5px] border-solid border-[color-mix(in_oklab,var(--c)_64%,var(--bg))] bg-[color-mix(in_oklab,var(--c)_27%,var(--bg))] shadow-[inset_0_1.5px_0_rgb(255_255_255/.6),0_10px_18px_-9px_color-mix(in_oklab,var(--c)_55%,transparent)] dark:shadow-[inset_0_1.5px_0_rgb(255_255_255/.12),0_10px_18px_-9px_rgb(0_0_0/.6)]";

/** The spring to use, or none for people who asked for less motion. */
export function useSettle() {
  return useReducedMotion() ? still : settle;
}

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "w-full max-w-md rounded-3xl bg-bg p-5 text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
      {...props}
    />
  );
}

/** Title row: what this is, a quiet second line, and actions on the right. */
export function PanelHead({
  title,
  note,
  icon,
  children,
  className,
}: {
  title: React.ReactNode;
  note?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex min-h-9 items-center gap-3", className)}>
      {icon}
      <div className="min-w-0 flex-1">
        <h3 className="m-0 truncate text-[15px] leading-snug font-semibold tracking-[-0.01em]">{title}</h3>
        {note ? <p className="m-0 truncate text-[13px] leading-snug text-muted-foreground">{note}</p> : null}
      </div>
      {children}
    </header>
  );
}

const BTN = {
  solid: "tactile bg-key text-key-fg hover:brightness-108",
  soft: "tactile-soft bg-accent text-fg hover:bg-line-strong",
  quiet: "bg-transparent text-body hover:bg-accent hover:text-fg",
} as const;

export function Btn({
  tone = "soft",
  size = "md",
  className,
  ...props
}: React.ComponentProps<"button"> & { tone?: keyof typeof BTN; size?: "sm" | "md" | "icon" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border-0 font-medium whitespace-nowrap outline-none select-none [-webkit-tap-highlight-color:transparent]",
        "transition-[background-color,color,opacity,scale] duration-150 ease-out active:scale-[0.96] motion-reduce:active:scale-100",
        "focus-visible:shadow-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-45",
        size === "md" && "h-9 rounded-xl px-3.5 text-[13px]",
        size === "sm" && "h-7.5 rounded-lg px-2.5 text-[13px]",
        size === "icon" && "size-8 rounded-lg p-0",
        BTN[tone],
        className,
      )}
      {...props}
    />
  );
}

export type MarkState = "waiting" | "working" | "done" | "failed" | "paused";

const MARK_WORDS: Record<MarkState, string> = {
  waiting: "Waiting",
  working: "Working",
  done: "Done",
  failed: "Failed",
  paused: "Paused",
};

/** Round status mark. The shape changes as well as the colour. */
export function Mark({ state, className }: { state: MarkState; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative grid size-5 shrink-0 place-items-center", className)}>
      <span className="sr-only">{MARK_WORDS[state]}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          aria-hidden="true"
          initial={{ opacity: 0, scale: reduced ? 1 : 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reduced ? 1 : 0.4 }}
          transition={reduced ? still : pop}
          className="col-start-1 row-start-1 grid size-full place-items-center"
        >
          {state === "done" ? (
            <span className="grid size-full place-items-center rounded-full bg-success text-bg">
              <CheckIcon weight="bold" className="size-[62%]" />
            </span>
          ) : state === "failed" ? (
            <span className="grid size-full place-items-center rounded-full bg-destructive text-bg">
              <XIcon weight="bold" className="size-[58%]" />
            </span>
          ) : state === "paused" ? (
            <span className="grid size-full place-items-center rounded-full bg-accent text-body">
              <PauseIcon weight="fill" className="size-[55%]" />
            </span>
          ) : state === "working" ? (
            <Spin className="size-[80%]" />
          ) : (
            <span className="size-2 rounded-full bg-line-strong" />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Spin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={cn("size-4 animate-spin [animation-duration:800ms]", className)}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="2.2" opacity="0.14" />
      <path d="M8 1.5A6.5 6.5 0 0 1 14.5 8" stroke="var(--brand)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Text with a slow light passing through it, for work in progress. */
export function Glow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "bg-[linear-gradient(100deg,var(--muted-foreground,var(--muted))_35%,var(--fg)_50%,var(--muted-foreground,var(--muted))_65%)] bg-[length:240%_100%] bg-clip-text text-transparent",
        "animate-[ai-glow_2.2s_linear_infinite] motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-body",
        className,
      )}
    >
      <style href="ai-glow" precedence="low">
        {"@keyframes ai-glow{from{background-position:120% 0}to{background-position:-120% 0}}"}
      </style>
      {children}
    </span>
  );
}

/** Opens and closes by height. */
export function Fold({
  open,
  id,
  children,
  className,
}: {
  open: boolean;
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const spring = useSettle();
  return (
    <motion.div
      id={id}
      initial={false}
      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={spring}
      inert={!open}
      className="overflow-hidden"
    >
      <div className={className}>{children}</div>
    </motion.div>
  );
}

/** Swaps one bit of text or one icon for another in the same place. */
export function Swap({ id, children, className }: { id: string | number; children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative inline-grid", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
          transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          className="col-start-1 row-start-1 inline-flex items-center gap-1.5"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Thin bar for a share of something. */
export function Meter({
  value,
  label,
  tone = "bg-brand",
  className,
}: {
  /** 0 to 1. */
  value: number;
  label: string;
  tone?: string;
  className?: string;
}) {
  const spring = useSettle();
  const share = Math.min(1, Math.max(0, value));
  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
      className={cn("block h-1.5 overflow-hidden rounded-full bg-accent", className)}
    >
      <motion.span
        initial={false}
        animate={{ width: `${share * 100}%` }}
        transition={spring}
        className={cn("block h-full rounded-full", tone)}
      />
    </span>
  );
}

/** One choice out of a few, as a small row of tabs. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: {
  label: string;
  options: readonly { value: T; label: React.ReactNode }[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
}) {
  const id = React.useId();
  const spring = useSettle();
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-[10px] bg-accent p-[3px]", className)}>
      {options.map((option, i) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              const next = (i + step + options.length) % options.length;
              onValueChange(options[next]!.value);
              (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
            }}
            className={cn(
              "relative isolate flex h-7 flex-1 cursor-pointer items-center justify-center rounded-[7px] border-0 bg-transparent px-2.5 text-xs font-medium whitespace-nowrap outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
              on ? "text-fg" : "text-muted-foreground hover:text-fg",
            )}
          >
            {on ? (
              <motion.span
                layoutId={`${id}-on`}
                transition={spring}
                className="absolute inset-0 -z-10 rounded-[7px] bg-bg shadow-[var(--shadow-tactile-surface)] dark:bg-line-strong"
              />
            ) : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const TINTS = [
  "bg-[#e4e4fd] text-[#4346b8] dark:bg-[#33356b] dark:text-[#cfd0ff]",
  "bg-[#fde6d8] text-[#9a4311] dark:bg-[#54301c] dark:text-[#ffcfb3]",
  "bg-[#d5f2ea] text-[#0b6b55] dark:bg-[#143f35] dark:text-[#a5ecd9]",
  "bg-[#fbe2ee] text-[#97305f] dark:bg-[#4f2338] dark:text-[#ffc4dd]",
  "bg-[#dcecfa] text-[#215c8f] dark:bg-[#1c3a55] dark:text-[#b7dcfb]",
] as const;

/** Initials on a soft tint. The same name always gets the same tint. */
export function Face({ name, className }: { name: string; className?: string }) {
  const seed = [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
        TINTS[seed % TINTS.length],
        className,
      )}
    >
      {name
        .split(" ")
        .map((word) => word[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}

/** Reveals text a word at a time. Returns what is showing and whether it is finished. */
export function useTyped(text: string, { play = true, every = 38 }: { play?: boolean; every?: number } = {}) {
  const reduced = useReducedMotion();
  const words = React.useMemo(() => text.split(/(?<=\s)/), [text]);
  const [state, setState] = React.useState({ text, count: 0 });
  const count = state.text === text ? state.count : 0;
  const done = reduced ? play : count >= words.length;

  React.useEffect(() => {
    if (!play || done) return;
    const timer = setTimeout(() => setState({ text, count: count + 1 }), every);
    return () => clearTimeout(timer);
  }, [count, done, every, play, text]);

  return { text: done ? text : words.slice(0, play ? count : 0).join(""), done };
}

/** Copies text, and says so for a moment. */
export function useCopy() {
  const [copied, setCopied] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = React.useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }, []);
  return { copied, copy };
}

/** Text field, filled instead of outlined. */
export const field =
  "h-10 w-full rounded-xl border-0 bg-accent px-3 text-base text-fg outline-none placeholder:text-muted-foreground focus-visible:bg-brand/10 sm:text-sm";

/** Popup surface for menus and popovers. */
export const popup =
  "origin-[var(--transform-origin)] rounded-2xl bg-bg p-1.5 text-sm text-fg shadow-[var(--shadow-tactile-raised)] outline-none transition-[scale,opacity] duration-200 ease-[cubic-bezier(.2,0,0,1)] data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:duration-120 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:transition-none";

/** On or off. Give it a label unless one is tied to it from outside. */
export function Toggle({
  on,
  onChange,
  label,
  className,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-5 w-8.5 shrink-0 cursor-pointer rounded-full border-0 p-0 outline-none transition-colors duration-200 after:absolute after:-inset-2 after:content-[''] focus-visible:shadow-[var(--focus-ring)]",
        on ? "bg-brand" : "bg-line-strong",
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-200 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transition-none",
          on && "translate-x-3.5",
        )}
      />
    </button>
  );
}
