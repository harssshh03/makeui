"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowBendDownRightIcon } from "@phosphor-icons/react";

import { Fold, Panel, useSettle, useTyped } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AnswerSource {
  title: string;
  /** "lakes.example" */
  site: string;
  href?: string;
  /** The line the answer leans on. */
  quote?: string;
}

export interface AiAnswerProps {
  /** What was asked. */
  question: string;
  /** Put [1] after a sentence to cite the first source, [2] for the second. A blank line starts a new paragraph. */
  text: string;
  /** In the order they are cited. */
  sources: AnswerSource[];
  /** Writes the answer out a word at a time. */
  streaming?: boolean;
  /** Questions people tend to ask next. */
  followUps?: string[];
  /** Called with the follow-up that was pressed. */
  onAsk?: (question: string) => void;
  className?: string;
}

/** "One sentence.[1][2] Another." becomes sentences that know their sources. */
function parse(text: string) {
  return text.split(/\n{2,}/).map((paragraph) =>
    [...paragraph.matchAll(/([^[]+)((?:\[\d+\])*)/g)].map((m) => ({
      text: m[1]!,
      cites: [...(m[2] ?? "").matchAll(/\d+/g)].map((n) => Number(n[0]) - 1),
    })),
  );
}

/** An answer you can check. Point at a source and the words that came from it light up. */
export function AiAnswer({ question, text, sources, streaming = false, followUps, onAsk, className }: AiAnswerProps) {
  const spring = useSettle();
  const typed = useTyped(text, { every: 34 });
  const shown = streaming ? typed.text : text;
  const done = !streaming || typed.done;
  const [active, setActive] = React.useState<number | null>(null);
  const point = (i: number | null) => ({
    onPointerEnter: () => setActive(i),
    onPointerLeave: () => setActive(null),
    onFocus: () => setActive(i),
    onBlur: () => setActive(null),
  });

  return (
    <Panel data-slot="ai-answer" className={cn("max-w-lg p-6", className)}>
      <h3 className="m-0 text-lg leading-snug font-semibold tracking-[-0.015em] text-balance">{question}</h3>
      <div aria-busy={!done} className="mt-3 space-y-3 text-[15px] leading-[1.7] text-body">
        {parse(shown).map((paragraph, p) => (
          <div key={p}>
            {paragraph.map((part, i) => (
              <React.Fragment key={i}>
                <span
                  className={cn(
                    "rounded-[5px] box-decoration-clone py-0.5 transition-[background-color,color] duration-200",
                    active !== null && part.cites.includes(active) && "bg-brand/14 text-fg",
                  )}
                >
                  {part.text}
                </span>
                {part.cites.map((c) =>
                  sources[c] ? (
                    <a
                      key={c}
                      href={sources[c].href ?? "#"}
                      aria-label={`Source ${c + 1}, ${sources[c].title}`}
                      onClick={(e) => sources[c]?.href || e.preventDefault()}
                      {...point(c)}
                      className={cn(
                        "mr-0.5 ml-1 inline-grid size-[18px] place-items-center rounded-full align-[2px] text-[11px] leading-none font-medium no-underline tabular-nums outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                        active === c ? "bg-[oklch(from_var(--brand)_0.54_c_h)] text-white" : "bg-accent text-body",
                      )}
                    >
                      {c + 1}
                    </a>
                  ) : null,
                )}
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>

      <Fold open={done} className="pt-5">
        <ul className="m-0 grid list-none gap-1.5 p-0 sm:grid-cols-3">
          {sources.map((s, i) => (
            <li key={s.title} className="min-w-0">
              <a
                href={s.href ?? "#"}
                onClick={(e) => s.href || e.preventDefault()}
                {...point(i)}
                className={cn(
                  "block h-full rounded-xl p-3 no-underline outline-none transition-colors",
                  active === i ? "bg-brand/14" : "bg-surface",
                )}
              >
                <span className="block truncate text-[13px] font-medium text-fg">{s.title}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="tabular-nums">{i + 1}</span>
                  <span className="truncate">{s.site}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="relative mt-2.5 h-10 text-[13px] leading-normal text-body">
          <AnimatePresence initial={false}>
            <motion.p
              key={active ?? "none"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={cn("absolute inset-0 m-0 line-clamp-2", active === null && "text-muted-foreground")}
            >
              {active === null ? "Point at a source to see what it says." : `“${sources[active]?.quote ?? sources[active]?.title}”`}
            </motion.p>
          </AnimatePresence>
        </div>
        {followUps?.length ? (
          <ul className="m-0 mt-2 list-none p-0">
            {followUps.map((q, i) => (
              <motion.li
                key={q}
                initial={{ opacity: 0, y: 6 }}
                animate={done ? { opacity: 1, y: 0 } : undefined}
                transition={{ ...spring, delay: done ? 0.1 + i * 0.05 : 0 }}
              >
                <button
                  type="button"
                  onClick={() => onAsk?.(q)}
                  className="-mx-2.5 flex w-[calc(100%+20px)] cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-2.5 py-2 text-left font-medium text-fg outline-none transition-colors hover:bg-surface focus-visible:shadow-[var(--focus-ring)]"
                >
                  <ArrowBendDownRightIcon weight="bold" className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  {q}
                </button>
              </motion.li>
            ))}
          </ul>
        ) : null}
      </Fold>
    </Panel>
  );
}
