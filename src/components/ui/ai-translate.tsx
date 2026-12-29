"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowsLeftRightIcon, CaretDownIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";

import { Btn, Choice, settle, still, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

/** A bit of the text and what it became. Point at one and the other lights up. */
export type TranslatedPair = [from: string, to: string];

export interface AiTranslateProps {
  /** Language names, like "English". */
  languages: string[];
  from: string;
  to: string;
  /** Called when a language is picked, or when the two are swapped. */
  onLanguagesChange: (from: string, to: string) => void;
  text: string;
  onTextChange: (text: string) => void;
  /** The translation, in pairs that follow each other. Give one pair if you have no finer match. */
  result: TranslatedPair[];
  /** A new translation is on its way. */
  busy?: boolean;
  tone?: "friendly" | "formal";
  /** Shows the tone switch. */
  onToneChange?: (tone: "friendly" | "formal") => void;
  className?: string;
}

const TONES = [
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
] as const;

/** Two panes that keep up while you type. Point at a phrase to see which words it came from. */
export function AiTranslate({
  languages,
  from,
  to,
  onLanguagesChange,
  text,
  onTextChange,
  result,
  busy = false,
  tone = "friendly",
  onToneChange,
  className,
}: AiTranslateProps) {
  const reduced = useReducedMotion();
  const { copied, copy } = useCopy();
  const [active, setActive] = React.useState<number | null>(null);
  const [turns, setTurns] = React.useState(0);
  const whole = result.map(([, b]) => b).join("");
  const matches = result.map(([a]) => a).join("") === text;

  const select = (label: string, value: string, onChange: (v: string) => void) => (
    <span className="relative inline-flex items-center rounded-xl transition-colors hover:bg-accent has-[select:focus-visible]:shadow-[var(--focus-ring)]">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 cursor-pointer appearance-none border-0 bg-transparent pr-8 pl-3 text-[15px] font-semibold text-fg outline-none focus-visible:shadow-none [&_option]:bg-bg [&_option]:text-fg"
      >
        {languages.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
      <CaretDownIcon weight="bold" aria-hidden="true" className="pointer-events-none absolute right-2.5 size-3 text-muted-foreground" />
    </span>
  );

  return (
    <section
      data-slot="ai-translate"
      className={cn(
        "grid w-full max-w-2xl rounded-3xl bg-bg text-left text-fg shadow-[var(--shadow-tactile-surface)] sm:grid-cols-2",
        className,
      )}
    >
      <div className="relative flex min-h-56 flex-col p-3">
        {select("From", from, (next) => onLanguagesChange(next, next === to ? from : to))}
        <Btn
          size="icon"
          aria-label="Swap languages"
          onClick={() => {
            setTurns(turns + 1);
            onLanguagesChange(to, from);
            onTextChange(whole);
          }}
          className="absolute top-3 right-3 z-10 size-9 rounded-full bg-bg shadow-[var(--shadow-tactile-raised)] sm:-right-4.5"
        >
          <motion.span
            initial={false}
            animate={{ rotate: turns * 180 }}
            transition={reduced ? still : settle}
          >
            <ArrowsLeftRightIcon weight="bold" className="size-4" aria-hidden="true" />
          </motion.span>
        </Btn>
        <div className="relative mt-2 flex-1 text-lg leading-[1.6] tracking-[-0.005em]">
          {/* The same words behind the field, to mark the ones that belong together. */}
          <p aria-hidden="true" className="pointer-events-none absolute inset-0 m-0 px-3 break-words whitespace-pre-wrap text-transparent">
            {matches
              ? result.map(([a], i) => (
                  <span key={i} className={cn("rounded-[5px] box-decoration-clone py-0.5 transition-colors duration-150", active === i && "bg-brand/16")}>
                    {a}
                  </span>
                ))
              : text}
          </p>
          <textarea
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            aria-label={`Text in ${from}`}
            placeholder="Write or paste something"
            className="relative block min-h-full w-full resize-none border-0 bg-transparent px-3 py-0 text-lg leading-[1.6] tracking-[-0.005em] break-words outline-none [field-sizing:content] placeholder:text-muted-foreground focus-visible:shadow-none"
          />
        </div>
        <span className="px-3 pt-2 text-xs text-muted-foreground tabular-nums">{text.length} characters</span>
      </div>

      <div className="flex min-h-56 flex-col rounded-b-3xl bg-surface p-3 sm:rounded-l-none sm:rounded-r-3xl sm:pl-5">
        {select("To", to, (next) => onLanguagesChange(next === from ? to : from, next))}
        <p
          lang={to}
          aria-live="polite"
          aria-busy={busy}
          onPointerLeave={() => setActive(null)}
          className={cn(
            "m-0 mt-2 flex-1 px-3 text-lg leading-[1.6] tracking-[-0.005em] break-words whitespace-pre-wrap transition-opacity duration-200",
            busy && "opacity-45",
          )}
        >
          {result.map(([, b], i) => (
            <motion.span
              key={`${to}${tone}${b}${i}`}
              initial={{ opacity: 0, filter: reduced ? "none" : "blur(5px)" }}
              animate={{ opacity: 1, filter: reduced ? "none" : "blur(0px)" }}
              transition={{ duration: 0.3, delay: reduced ? 0 : i * 0.045 }}
              onPointerEnter={() => setActive(i)}
              className={cn("rounded-[5px] box-decoration-clone py-0.5 transition-colors duration-150", active === i && "bg-brand/16")}
            >
              {b}
            </motion.span>
          ))}
        </p>
        <div className="flex items-center justify-between gap-2 pt-2 pl-1">
          {onToneChange ? (
            <Choice label="Tone" options={TONES} value={tone} onValueChange={onToneChange} />
          ) : (
            <span />
          )}
          <Btn tone="quiet" size="icon" aria-label="Copy the translation" disabled={!whole} onClick={() => void copy(whole)}>
            <Swap id={copied === whole ? "yes" : "no"}>
              {copied === whole && whole ? (
                <CheckIcon weight="bold" className="size-4" aria-hidden="true" />
              ) : (
                <CopyIcon weight="bold" className="size-4" aria-hidden="true" />
              )}
            </Swap>
          </Btn>
        </div>
      </div>
    </section>
  );
}
