"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";

import { Glow, settle, still, useTyped } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SearchHit {
  title: string;
  /** Where it lives: "Help, Billing". */
  place: string;
  href?: string;
}

export interface SearchAnswer {
  /** Leave it out when there is no good answer. An honest list beats a guess. */
  answer?: string;
  /** Titles of the hits the answer is based on. They move to the top. */
  basedOn?: string[];
  hits: SearchHit[];
}

export interface AiSearchBarProps {
  /** Returns the answer and the pages. The signal aborts when people keep typing. */
  onSearch: (query: string, signal: AbortSignal) => Promise<SearchAnswer>;
  /** Called with the result that was opened. */
  onPick?: (hit: SearchHit) => void;
  /** Text to start with. */
  defaultQuery?: string;
  /** Text in the empty field, and its label. */
  placeholder?: string;
  className?: string;
}

/** Search that answers first and still shows its pages. */
export function AiSearchBar({
  onSearch,
  onPick,
  defaultQuery = "",
  placeholder = "Search or ask",
  className,
}: AiSearchBarProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : settle;
  const id = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState(defaultQuery);
  const [result, setResult] = React.useState<{ for: string; data: SearchAnswer } | null>(null);
  const [at, setAt] = React.useState(-1);
  const q = query.trim();
  const data = q ? result?.data : undefined;
  const loading = Boolean(q) && result?.for !== q;
  const hits = [...(data?.hits ?? [])].sort(
    (a, b) => Number(data!.basedOn?.includes(b.title) ?? 0) - Number(data!.basedOn?.includes(a.title) ?? 0),
  );
  const typed = useTyped(data?.answer ?? "", { every: 26 });

  React.useEffect(() => {
    if (!q) return;
    const run = new AbortController();
    const timer = setTimeout(() => {
      onSearch(q, run.signal).then(
        (next) => !run.signal.aborted && setResult({ for: q, data: next }),
        () => !run.signal.aborted && setResult({ for: q, data: { hits: [] } }),
      );
    }, 180);
    return () => {
      run.abort();
      clearTimeout(timer);
    };
  }, [onSearch, q]);

  const change = (next: string) => {
    setQuery(next);
    setAt(-1);
  };

  return (
    <search
      data-slot="ai-search-bar"
      className={cn(
        "block w-full max-w-lg overflow-hidden rounded-3xl bg-bg text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)] transition-shadow focus-within:shadow-[var(--shadow-tactile-raised)]",
        className,
      )}
    >
      <div className="flex h-14 items-center gap-3 pr-3 pl-5">
        <MagnifyingGlassIcon weight="bold" className="size-4.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          ref={input}
          role="combobox"
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") change("");
            if (e.key === "Enter" && hits[at]) onPick?.(hits[at]);
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!step || !hits.length) return;
            e.preventDefault();
            setAt((at + step + hits.length + (at < 0 && step < 0 ? 1 : 0)) % hits.length);
          }}
          aria-label={placeholder}
          aria-expanded={Boolean(data)}
          aria-controls={`${id}-list`}
          aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
          placeholder={placeholder}
          autoComplete="off"
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-none"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear"
            onClick={() => {
              change("");
              input.current?.focus();
            }}
            className="grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
          >
            <XIcon weight="bold" className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {q ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring}
            className="overflow-hidden"
          >
            {data?.answer || (loading && !data) ? (
              <div aria-live="polite" className="mx-2.5 rounded-2xl bg-surface p-4">
                {data?.answer ? (
                  // The whole answer holds the space, so the list below never jumps while it is written.
                  <p className={cn("relative m-0 text-[15px] leading-relaxed transition-opacity", loading && "opacity-50")}>
                    <span aria-hidden="true" className="invisible">{data.answer}</span>
                    <span className="absolute inset-0">{typed.text}</span>
                  </p>
                ) : (
                  <Glow>Reading the pages</Glow>
                )}
              </div>
            ) : null}
            <ul id={`${id}-list`} role="listbox" aria-label="Pages" className="m-0 list-none p-2.5">
              {hits.map((hit, i) => {
                const used = data?.basedOn?.includes(hit.title);
                return (
                  <li key={hit.title} role="presentation">
                    <a
                      id={`${id}-${i}`}
                      role="option"
                      aria-selected={i === at}
                      tabIndex={-1}
                      href={hit.href ?? "#"}
                      onPointerMove={() => setAt(i)}
                      onClick={(e) => {
                        if (!hit.href) e.preventDefault();
                        onPick?.(hit);
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-fg no-underline outline-none",
                        i === at && "bg-accent",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">
                          <Marked text={hit.title} query={q} />
                        </span>
                        <span className="block truncate text-[13px] text-muted-foreground">{hit.place}</span>
                      </span>
                      {used ? <span className="text-xs text-muted-foreground">Used in the answer</span> : null}
                    </a>
                  </li>
                );
              })}
              {data && !hits.length ? (
                <li className="px-3 py-2.5 text-muted-foreground">No page mentions “{q}”.</li>
              ) : null}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </search>
  );
}

/** Bold where the title matches what was typed. */
function Marked({ text, query }: { text: string; query: string }) {
  const words = query
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return text;
  return text
    .split(new RegExp(`(${words.join("|")})`, "gi"))
    .map((piece, i) => (i % 2 ? <strong key={i} className="font-semibold">{piece}</strong> : piece));
}
