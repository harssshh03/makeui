"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export type Knob =
  | {
      kind: "number";
      start: number;
      /** Where it runs from when the sheet opens. */
      from: number;
      min: number;
      max: number;
      step?: number;
      /** Pixels to drag for one step. */
      pull?: number;
    }
  | { kind: "color"; start: string; options: string[] }
  | { kind: "pick"; start: string; options: string[] }
  | { kind: "text"; start: string };
export type Knobs = Record<string, Knob>;
export type Values = Record<string, string | number>;

const HOLE = /\$(\w+)/;

/** The code as text, with the values filled in. */
export function writeOut(code: string, knobs: Knobs, values: Values) {
  return code.replace(/\$(\w+)/g, (all, key: string) => (key in knobs ? String(values[key]) : all));
}

interface PartProps<K extends Knob["kind"]> {
  name: string;
  knob: Extract<Knob, { kind: K }>;
  value: string | number;
  /** You changed it, so it is marked with the highlighter. */
  mine: boolean;
  onChange: (value: string | number) => void;
}

const chip = (mine: boolean) =>
  cn(
    "relative inline-flex h-[1.75em] items-center rounded-md px-1.5 align-baseline indent-0 font-medium outline-none transition-[background-color,color] duration-200",
    mine
      ? "bg-[#ffe27a] text-[#4a3b0a] hover:bg-[#ffd84d] focus-visible:bg-[#ffd84d] dark:bg-[#6b5a14] dark:text-[#fff3c4] dark:hover:bg-[#7d6a1a] dark:focus-visible:bg-[#7d6a1a]"
      : "bg-brand/10 text-brand-text hover:bg-brand/20 focus-visible:bg-brand/25",
    "focus-visible:shadow-none",
  );

function NumberPart({ name, knob, value, mine, onChange }: PartProps<"number">) {
  const reduced = useReducedMotion();
  const drag = React.useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const [held, setHeld] = React.useState(false);
  const { min, max, step = 1, pull = 3 } = knob;
  const now = Number(value);
  const set = (next: number) => {
    const fit = Number((Math.round(Math.min(max, Math.max(min, next)) / step) * step).toFixed(2));
    if (fit !== now) onChange(fit);
  };
  const leave = () => {
    drag.current = null;
    setHeld(false);
  };
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={name}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, from: now, moved: false };
        setHeld(true);
      }}
      onPointerMove={(e) => {
        const from = drag.current;
        if (!from) return;
        const by = Math.trunc((e.clientX - from.x) / pull);
        if (by) from.moved = true;
        if (from.moved) set(from.from + by * step);
      }}
      onPointerUp={(e) => {
        // A plain tap answers with a shake to the sides: this one is dragged.
        if (!drag.current?.moved && !reduced) {
          e.currentTarget.animate([{ translate: "0" }, { translate: "-5px" }, { translate: "4px" }, { translate: "-2px" }, { translate: "0" }], { duration: 360, easing: "ease-out" });
        }
        leave();
      }}
      onPointerCancel={leave}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        set(now + by * step * (e.shiftKey ? 5 : 1));
      }}
      className={cn(chip(mine), "group/number cursor-ew-resize touch-pan-y tabular-nums select-none")}
    >
      {/* Two small arrows step out to the sides when you point at it. */}
      {[-1, 1].map((side) => (
        <svg
          key={side}
          viewBox="0 0 6 8"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 h-2 w-1.5 -translate-y-1/2 fill-current opacity-0 transition-[opacity,translate] duration-200 group-hover/number:opacity-70",
            side < 0 ? "-left-2 translate-x-1 group-hover/number:translate-x-0" : "-right-2 -translate-x-1 -scale-x-100 group-hover/number:translate-x-0",
            held && "translate-x-0 opacity-100",
          )}
        >
          <path d="M5 .8v6.400a.5.5 0 0 1-.8.4L.7 4.400a.5.5 0 0 1 0-.8L4.200.4A.5.5 0 0 1 5 .8Z" />
        </svg>
      ))}
      {value}
    </span>
  );
}

const after = (options: string[], value: string | number) => options[(options.indexOf(String(value)) + 1) % options.length]!;

function ColorPart({ name, knob, value, mine, onChange }: PartProps<"color">) {
  return (
    <button
      type="button"
      aria-label={`${name}: ${value}. Press for another colour`}
      data-cuelume-tap=""
      onClick={() => onChange(after(knob.options, value))}
      className={cn(chip(mine), "group/color cursor-pointer border-0 pl-6 font-mono text-[length:inherit]")}
    >
      <span className="absolute top-1/2 left-1.5 -mt-1.5 grid size-3 transition-[scale] duration-200 ease-[cubic-bezier(.34,1.8,.64,1)] group-hover/color:scale-125 group-active/color:scale-75 motion-reduce:transform-none">
        <AnimatePresence initial={false}>
          <motion.span
            key={value}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ opacity: 0.99 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            style={{ background: String(value) }}
            className="col-start-1 row-start-1 rounded-full"
          />
        </AnimatePresence>
      </span>
      {value}
    </button>
  );
}

function PickPart({ name, knob, value, mine, onChange }: PartProps<"pick">) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      aria-label={`${name}: ${value}. Press for another one`}
      data-cuelume-tap=""
      onClick={() => onChange(after(knob.options, value))}
      className={cn(chip(mine), "cursor-pointer overflow-hidden border-0 font-mono text-[length:inherit]")}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-110%" }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 36 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function TextPart({ name, value, mine, onChange }: PartProps<"text">) {
  const text = String(value);
  return (
    <input
      aria-label={name}
      value={text}
      maxLength={18}
      spellCheck={false}
      autoComplete="off"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      // A letter is one `ch` wide in this font, and there is room for the cursor.
      style={{ width: `calc(${Math.max(2, text.length)}ch + 14px)` }}
      className={cn(chip(mine), "cursor-text border-0 font-mono text-[length:inherit] caret-current")}
    />
  );
}

/** Plain code, except that some of it can be changed: numbers by dragging, colours and words by pressing, text by typing. */
export function LiveCode({
  code,
  knobs,
  values,
  mine,
  onChange,
  className,
}: {
  code: string;
  knobs: Knobs;
  values: Values;
  mine: Values;
  onChange: (key: string, value: string | number) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="The code, with values you can change" className={cn("font-mono text-xs leading-[2.15] text-muted sm:text-sm sm:leading-[2]", className)}>
      {code.split("\n").map((line, i) => {
        const deep = line.length - line.trimStart().length;
        return (
          <div
            key={i}
            // Long lines wrap on a phone, and go on a little further in.
            style={{ paddingLeft: `${deep + 2}ch`, textIndent: "-2ch", "--i": i } as React.CSSProperties}
            className="min-h-[1.2em] motion-safe:group-data-open/paper:animate-[paper-line_520ms_cubic-bezier(.23,1,.32,1)_calc(var(--i)*32ms)_both]"
          >
            {line
              .trimStart()
              .split(new RegExp(HOLE, "g"))
              .map((bit, n) => {
                const knob = n % 2 ? knobs[bit] : undefined;
                if (!knob) return bit.split(/(<\/?[A-Z]\w+)/).map((s, m) => (m % 2 ? <span key={m} className="text-fg">{s}</span> : s));
                const shared = { name: bit, value: values[bit]!, mine: bit in mine, onChange: (value: string | number) => onChange(bit, value) };
                if (knob.kind === "number") return <NumberPart key={bit} knob={knob} {...shared} />;
                if (knob.kind === "text") return <TextPart key={bit} knob={knob} {...shared} />;
                if (knob.kind === "color") return <ColorPart key={bit} knob={knob} {...shared} />;
                return <PickPart key={bit} knob={knob} {...shared} />;
              })}
          </div>
        );
      })}
      <style href="paper-line" precedence="low">
        {"@keyframes paper-line{from{opacity:0;transform:translateY(8px)}}"}
      </style>
    </div>
  );
}
