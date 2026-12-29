"use client";

import * as React from "react";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";

import { Btn, Fold, Glow, Panel, PanelHead } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface KnowledgeSource {
  id: string;
  name: string;
  /** What it is, as a small icon. */
  icon: React.ReactNode;
  /** How much is in it: "214 pages". */
  amount: string;
  /** When it was read last: "2 hours ago". */
  read: string;
  /** Fresh, old enough to read again, being read, or out of reach. */
  state: "fresh" | "old" | "reading" | "failed";
}

export interface KnowledgeHit {
  /** Id of the source. */
  source: string;
  /** The sentence it found. */
  text: string;
}

export interface KnowledgeBaseProps {
  /** Everything your assistant has read. */
  sources: KnowledgeSource[];
  /** Reads one source again. */
  onRefresh: (id: string) => void;
  /** Looks something up, the way your assistant would. */
  onTest: (question: string) => Promise<KnowledgeHit | null>;
  className?: string;
}

const STATE = { fresh: "", old: "Getting old", reading: "Reading", failed: "Out of reach" } as const;

/** What it knows, how fresh that is, and a field to try it out before anybody else does. */
export function KnowledgeBase({ sources, onRefresh, onTest, className }: KnowledgeBaseProps) {
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [hit, setHit] = React.useState<KnowledgeHit | null | undefined>(undefined);
  const test = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setHit(await onTest(text.trim()));
    setBusy(false);
  };
  return (
    <Panel data-slot="knowledge-base" className={cn("p-2.5", className)}>
      <PanelHead className="px-2.5 pt-1.5 pb-1" title="What it has read" note={`${sources.length} places`} />
      <ul className="m-0 list-none p-0">
        {sources.map((s) => {
          const lit = !busy && hit?.source === s.id;
          return (
            <li key={s.id} className={cn("rounded-2xl px-2.5 py-1 transition-colors duration-300", lit && "bg-brand/12")}>
              <div className="flex h-12 items-center gap-3">
                <span aria-hidden="true" className={cn("grid size-6 shrink-0 place-items-center [&_svg]:size-5", s.state === "failed" ? "text-destructive" : "text-body")}>
                  {s.icon}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">
                    {s.state === "reading" ? <Glow>Reading it again</Glow> : `${s.amount}, ${s.read}`}
                  </span>
                </span>
                {s.state === "old" || s.state === "failed" ? <span className={cn("text-[13px]", s.state === "failed" ? "text-destructive" : "text-body")}>{STATE[s.state]}</span> : null}
                <Btn size="icon" tone="quiet" aria-label={`Read again: ${s.name}`} disabled={s.state === "reading"} onClick={() => onRefresh(s.id)}>
                  <ArrowClockwiseIcon weight="bold" className={cn("size-3.5", s.state === "reading" && "animate-spin motion-reduce:animate-none")} />
                </Btn>
              </div>
              <Fold open={lit} className="pb-2 pl-9 text-[13px] leading-relaxed text-body">
                “{hit?.text}”
              </Fold>
            </li>
          );
        })}
      </ul>
      <form onSubmit={test} className="mt-2 flex items-center rounded-2xl bg-accent p-1 transition-colors focus-within:bg-brand/10">
        <input
          value={text}
          autoComplete="off"
          aria-label="Try a question"
          placeholder="Try a question"
          onChange={(e) => {
            setText(e.target.value);
            setHit(undefined);
          }}
          className="h-10 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
        />
        <Btn type="submit" tone="solid" disabled={!text.trim() || busy} className="h-10">
          {busy ? "Looking" : "Look it up"}
        </Btn>
      </form>
      <Fold open={hit === null && !busy}>
        <p role="status" className="m-0 px-3 pt-2.5 pb-1 text-[13px] text-body">
          Nothing about that in here. It would have to guess.
        </p>
      </Fold>
    </Panel>
  );
}
