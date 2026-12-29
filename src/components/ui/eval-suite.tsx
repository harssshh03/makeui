"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, MinusIcon } from "@phosphor-icons/react";

import { Panel } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface EvalTest {
  id: string;
  /** What was asked. */
  name: string;
  /** Passed with the old version. */
  before: boolean;
  /** Passed with the new version. */
  after: boolean;
  /** What went differently, in one line. */
  note?: string;
}

export interface EvalSuiteProps {
  /** Names of the old and the new version. */
  versions: [string, string];
  tests: EvalTest[];
  className?: string;
}

const kindOf = (t: EvalTest) => (t.before === t.after ? (t.after ? "same" : "never") : t.after ? "fixed" : "broke");
const WORDS = { same: "passes both times", never: "fails both times", fixed: "fixed", broke: "broken now" } as const;

/** One square for each test. The ones that stayed the same are quiet, so the changed ones stand out. */
export function EvalSuite({ versions, tests, className }: EvalSuiteProps) {
  const changed = tests.filter((t) => t.before !== t.after).sort((a, b) => Number(a.after) - Number(b.after));
  const [picked, setPicked] = React.useState(changed[0]?.id ?? tests[0]?.id);
  const one = tests.find((t) => t.id === picked);
  const pass = (k: "before" | "after") => tests.filter((t) => t[k]).length;
  const count = (k: string) => tests.filter((t) => kindOf(t) === k).length;
  const move = (e: React.KeyboardEvent, i: number) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const next = by ? tests[i + by] : undefined;
    if (!next) return;
    e.preventDefault();
    setPicked(next.id);
    (e.currentTarget.parentElement?.children[i + by!] as HTMLElement | undefined)?.focus();
  };
  return (
    <Panel data-slot="eval-suite" className={className}>
      <div className="flex items-end gap-4">
        {versions.map((v, i) => (
          <React.Fragment key={v}>
            {i ? <ArrowRightIcon weight="bold" aria-hidden="true" className="mb-2 size-4 text-muted-foreground" /> : null}
            <span className={cn(i ? "text-fg" : "text-muted-foreground")}>
              <span className="block text-[13px]">{v}</span>
              <b className="text-3xl leading-tight font-semibold tracking-[-0.04em] tabular-nums">{pass(i ? "after" : "before")}</b>
              <span className="text-[13px]"> of {tests.length}</span>
            </span>
          </React.Fragment>
        ))}
        <span className="ml-auto text-right text-[13px] leading-snug text-body tabular-nums">
          {count("fixed")} fixed
          <br />
          {count("broke")} broken
        </span>
      </div>
      <div role="group" aria-label="Tests" className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(1.75rem,1fr))] gap-1.5">
        {tests.map((t, i) => {
          const kind = kindOf(t);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === picked}
              aria-label={`${t.name}, ${WORDS[kind]}`}
              tabIndex={t.id === picked ? 0 : -1}
              onClick={() => setPicked(t.id)}
              onPointerEnter={() => setPicked(t.id)}
              onKeyDown={(e) => move(e, i)}
              className={cn(
                "grid aspect-square cursor-pointer place-items-center rounded-lg border-0 p-0 outline-none transition-[scale,background-color] duration-150 aria-pressed:scale-90 motion-reduce:transition-none [&_svg]:size-3.5",
                kind === "same" && "bg-accent hover:bg-line-strong",
                kind === "never" && "bg-line-strong text-muted-foreground",
                kind === "fixed" && "bg-success text-bg",
                kind === "broke" && "bg-destructive text-bg",
              )}
            >
              {kind === "fixed" ? <ArrowUpIcon weight="bold" /> : kind === "broke" ? <ArrowDownIcon weight="bold" /> : kind === "never" ? <MinusIcon weight="bold" /> : null}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4 min-h-16 rounded-2xl bg-surface px-4 py-3">
        {one ? (
          <>
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate font-medium">{one.name}</span>
              <span className={cn("shrink-0 text-[13px]", { fixed: "text-success", broke: "text-destructive", same: "text-muted-foreground", never: "text-muted-foreground" }[kindOf(one)])}>{WORDS[kindOf(one)]}</span>
            </span>
            <span className="block truncate text-[13px] text-body">{one.note ?? "Same answer as before"}</span>
          </>
        ) : null}
      </div>
    </Panel>
  );
}
