"use client";

import * as React from "react";

import { Btn, field, Fold, Glow, Panel, Swap, useTyped } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PromptVersion {
  id: string;
  text: string;
  /** "Leo, yesterday". */
  note: string;
}

export interface PromptStudioProps {
  /** Newest last. */
  versions: PromptVersion[];
  /** Called with a new text that is worth keeping. */
  onSave: (text: string) => void;
  /** Runs the prompt with the blanks filled in and gives back the answer. */
  onRun: (prompt: string) => Promise<string>;
  /** What stands in the blanks at first, by name. */
  examples?: Record<string, string>;
  className?: string;
}

const blanksOf = (text: string) => [...new Set([...text.matchAll(/\{\{\s*([\w -]+?)\s*\}\}/g)].map((m) => m[1]!))];

/** Write {{a blank}} and a field for it appears. Nothing is lost: every saved version stays one click away. */
export function PromptStudio({ versions, onSave, onRun, examples = {}, className }: PromptStudioProps) {
  const id = React.useId();
  const newest = versions.at(-1);
  const [at, setAt] = React.useState(newest?.id);
  const [text, setText] = React.useState(newest?.text ?? "");
  const [values, setValues] = React.useState(examples);
  const [busy, setBusy] = React.useState(false);
  const [answer, setAnswer] = React.useState("");
  const typed = useTyped(answer, { play: Boolean(answer) && !busy });
  const saved = versions.find((v) => v.id === at) ?? newest;
  const changed = text !== saved?.text;
  const blanks = blanksOf(text);
  const empty = blanks.some((b) => !values[b]?.trim());
  const run = async () => {
    setBusy(true);
    setAnswer(await onRun(text.replace(/\{\{\s*([\w -]+?)\s*\}\}/g, (_, b: string) => values[b] ?? "")));
    setBusy(false);
  };
  return (
    <Panel data-slot="prompt-studio" className={cn("p-2.5", className)}>
      <div role="group" aria-label="Versions" className="flex h-9 items-center gap-1">
        {versions.map((v, i) => (
          <Btn
            key={v.id}
            size="sm"
            tone={v.id === saved?.id ? "soft" : "quiet"}
            aria-pressed={v.id === saved?.id}
            onClick={() => {
              setAt(v.id);
              setText(v.text);
            }}
          >
            {i + 1}
          </Btn>
        ))}
        <span className="ml-1.5 min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
          <Swap id={changed ? "changed" : (saved?.id ?? "")}>{changed ? "Not saved yet" : saved?.note}</Swap>
        </span>
        {changed ? (
          <Btn
            size="sm"
            onClick={() => {
              onSave(text);
              setAt(undefined);
            }}
          >
            Keep as {versions.length + 1}
          </Btn>
        ) : null}
      </div>
      {/* The same text lies under the field, so the blanks can have a colour. */}
      <div className="relative mt-2 rounded-2xl bg-accent transition-colors focus-within:bg-brand/8">
        <p aria-hidden="true" className="m-0 min-h-28 px-3.5 py-3 text-base leading-relaxed break-words whitespace-pre-wrap text-transparent sm:text-sm">
          {text.split(/(\{\{[^}]*\}\})/).map((part, i) => (i % 2 ? <mark key={i} className="rounded-[5px] bg-brand/22 text-transparent">{part}</mark> : part))}{" "}
        </p>
        <textarea aria-label="Prompt" value={text} spellCheck={false} onChange={(e) => setText(e.target.value)} className="absolute inset-0 size-full resize-none overflow-hidden border-0 bg-transparent px-3.5 py-3 text-base leading-relaxed text-fg outline-none sm:text-sm" />
      </div>
      <div className="mt-2 flex flex-col gap-1.5">
        {blanks.map((b) => (
          <div key={b} className="flex items-center gap-3 pl-3.5">
            <label htmlFor={`${id}-${b}`} className="w-20 truncate text-[13px] font-medium text-brand-text">
              {b}
            </label>
            <input id={`${id}-${b}`} value={values[b] ?? ""} autoComplete="off" onChange={(e) => setValues({ ...values, [b]: e.target.value })} className={cn(field, "min-w-0 flex-1")} />
          </div>
        ))}
      </div>
      <Btn tone="solid" disabled={busy || empty || !text.trim()} onClick={run} className="mt-3 h-10 w-full">
        <Swap id={busy ? "busy" : empty ? "empty" : "run"}>{busy ? "Writing" : empty ? "Fill in the blanks" : "Run it"}</Swap>
      </Btn>
      <Fold open={Boolean(answer) || busy}>
        <p aria-live="polite" aria-busy={busy || !typed.done} className="m-0 min-h-14 px-2.5 pt-4 pb-1.5 leading-relaxed text-body">
          {busy ? <Glow>Thinking about it</Glow> : typed.text}
        </p>
      </Fold>
    </Panel>
  );
}
