"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface CodeSuggestionProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Gets everything before the cursor. Return what comes next, or null for nothing. */
  suggest: (before: string, signal: AbortSignal) => Promise<string | null>;
  /** Shown above the code. */
  file?: string;
  /** Milliseconds of quiet before it asks. */
  wait?: number;
  className?: string;
}

const TOKENS =
  /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|\b(const|let|var|function|return|if|else|for|of|in|while|new|await|async|import|from|export|default|type|interface|true|false|null|undefined)\b|\b(\d[\d_.]*)\b/g;
const TOKEN_TONES = [
  "text-muted-foreground",
  "text-[#0a7a5c] dark:text-[#7fdcc0]",
  "text-[#5054c9] dark:text-[#a9acff]",
  "text-[#a34a0b] dark:text-[#ffb68a]",
];

/** Just enough colour to read TypeScript. */
function paint(code: string) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of code.matchAll(TOKENS)) {
    out.push(code.slice(at, m.index));
    const kind = m.slice(1).findIndex(Boolean);
    out.push(
      <span key={m.index} className={TOKEN_TONES[kind]}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  out.push(code.slice(at));
  return out;
}

/** Grey code ahead of the cursor. Tab takes all of it, Ctrl or Cmd with the right arrow takes one word. */
export function CodeSuggestion({ value, onValueChange, suggest, file, wait = 250, className }: CodeSuggestionProps) {
  const area = React.useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = React.useState(value.length);
  const [ghost, setGhost] = React.useState<{ before: string; text: string } | null>(null);
  const [no, setNo] = React.useState<string | null>(null);
  const before = value.slice(0, caret);
  const after = value.slice(caret);
  // Typing the suggested letters keeps the suggestion, just shorter.
  const typed = ghost && before.startsWith(ghost.before) ? before.slice(ghost.before.length) : null;
  const next = ghost && typed !== null && ghost.text.startsWith(typed) ? ghost.text.slice(typed.length) : "";
  const open = Boolean(next) && no !== before && /^(\n|$)/.test(after);

  React.useEffect(() => {
    if (next || no === before) return;
    const run = new AbortController();
    const timer = setTimeout(() => {
      suggest(before, run.signal).then(
        (text) => !run.signal.aborted && setGhost(text ? { before, text } : null),
        () => undefined,
      );
    }, wait);
    return () => {
      run.abort();
      clearTimeout(timer);
    };
  }, [before, next, no, suggest, wait]);

  const accept = (part: "all" | "word") => {
    const text = part === "all" ? next : (next.match(/^\s*(?:\w+|[^\w\s]+)/)?.[0] ?? next);
    const to = caret + text.length;
    onValueChange(before + text + after);
    setCaret(to);
    requestAnimationFrame(() => {
      area.current?.focus();
      area.current?.setSelectionRange(to, to);
    });
  };

  const layer = "m-0 p-5 font-mono text-[13.5px] leading-[1.7] whitespace-pre [tab-size:2]";

  return (
    <div
      data-slot="code-suggestion"
      className={cn(
        "w-full max-w-xl overflow-hidden rounded-3xl bg-bg text-left text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      {file ? <p className="m-0 px-5 pt-4 text-[13px] text-muted-foreground">{file}</p> : null}
      <div className="overflow-x-auto">
        <div className="relative grid min-w-full w-max">
          <pre aria-hidden="true" className={cn(layer, "pointer-events-none col-start-1 row-start-1 min-h-52")}>
            {paint(before)}
            {open ? (
              <span key={ghost?.text} className="animate-[ghost-code_200ms_ease-out] text-muted-foreground/70 italic motion-reduce:animate-none">
                {next}
              </span>
            ) : null}
            {paint(after)}
            {"\n"}
          </pre>
          <textarea
            ref={area}
            value={value}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label={file ? `Code in ${file}` : "Code"}
            onChange={(e) => {
              onValueChange(e.target.value);
              setCaret(e.target.selectionStart);
              setNo(null);
            }}
            onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
            onKeyDown={(e) => {
              if (!open) return;
              if (e.key === "Tab" && !e.shiftKey) {
                e.preventDefault();
                accept("all");
              } else if (e.key === "ArrowRight" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                accept("word");
              } else if (e.key === "Escape") {
                e.preventDefault();
                setNo(before);
              }
            }}
            className={cn(
              layer,
              "col-start-1 row-start-1 block size-full resize-none overflow-hidden border-0 bg-transparent text-transparent caret-fg outline-none selection:bg-brand/25 focus-visible:shadow-none",
            )}
          />
        </div>
      </div>
      <p role="status" className="sr-only">
        {open ? `Suggestion: ${next}. Press Tab to take it.` : ""}
      </p>
      <div className="flex flex-wrap items-center gap-1 px-3 pb-3">
        <Hint keys="Tab" off={!open} onClick={() => accept("all")}>Take it</Hint>
        <Hint keys="Ctrl →" off={!open} onClick={() => accept("word")}>One word</Hint>
        <Hint keys="Esc" off={!open} onClick={() => setNo(before)}>Not that</Hint>
      </div>
      <style href="code-suggestion" precedence="low">
        {"@keyframes ghost-code{from{opacity:0}}"}
      </style>
    </div>
  );
}

function Hint({ keys, off, onClick, children }: { keys: string; off: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled={off}
      onClick={onClick}
      className="flex h-8 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2 text-xs text-body outline-none transition-[background-color,color,opacity] hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
    >
      <kbd className="rounded-md bg-accent px-1.5 py-0.5 font-sans text-[11px] font-medium text-fg">{keys}</kbd>
      {children}
    </button>
  );
}
