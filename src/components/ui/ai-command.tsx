"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowElbowDownLeftIcon, CheckIcon } from "@phosphor-icons/react";

import { Btn, pop, settle, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Understood {
  /** What will happen: "Move an event". */
  action: string;
  icon?: React.ReactNode;
  /** The values it found. `from` is the exact bit of text each one came from, and gets marked in the input. */
  parts: { label: string; value: string; from?: string }[];
  /** Something it still needs before it can run. */
  missing?: string;
}

export interface AiCommandProps {
  /** Turns the text into an action, or null when it makes no sense yet. Runs as people type. */
  understand: (text: string) => Understood | null | Promise<Understood | null>;
  /** Called when people press Enter or Do it. Resolve when it is finished. */
  onRun: (understood: Understood, text: string) => void | Promise<void>;
  /** Things people can say, shown while the field is empty. */
  examples?: string[];
  /** Text to start with. */
  defaultText?: string;
  /** Text in the empty field, and its label. */
  placeholder?: string;
  className?: string;
}

/** Say it in plain words. The words it understood get marked, and Enter does it. */
export function AiCommand({
  understand,
  onRun,
  examples = [],
  defaultText = "",
  placeholder = "What should happen?",
  className,
}: AiCommandProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : settle;
  const [text, setText] = React.useState(defaultText);
  const [found, setFound] = React.useState<{ for: string; what: Understood | null }>({ for: "", what: null });
  const [state, setState] = React.useState<"typing" | "running" | "done">("typing");
  const input = React.useRef<HTMLInputElement>(null);
  const marks = React.useRef<HTMLDivElement>(null);
  const trimmed = text.trim();
  const what = trimmed ? found.what : null;

  React.useEffect(() => {
    if (!trimmed) return;
    let gone = false;
    const timer = setTimeout(() => {
      void Promise.resolve(understand(trimmed)).then((next) => !gone && setFound({ for: trimmed, what: next }));
    }, 120);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [trimmed, understand]);

  const change = (next: string) => {
    setText(next);
    setState("typing");
  };
  const run = async () => {
    if (!what || what.missing || found.for !== trimmed || state !== "typing") return;
    setState("running");
    await onRun(what, trimmed);
    setState("done");
  };

  // The same text again, behind the field, with the understood words marked.
  const pieces: { text: string; on: boolean }[] = [];
  let rest = text;
  const spans = (what?.parts ?? [])
    .flatMap((p) => (p.from ? [p.from] : []))
    .map((from) => ({ from, at: text.toLowerCase().indexOf(from.toLowerCase()) }))
    .filter((s) => s.at >= 0)
    .sort((a, b) => a.at - b.at);
  for (const { from } of spans) {
    const at = rest.toLowerCase().indexOf(from.toLowerCase());
    if (at < 0) continue;
    pieces.push({ text: rest.slice(0, at), on: false }, { text: rest.slice(at, at + from.length), on: true });
    rest = rest.slice(at + from.length);
  }
  pieces.push({ text: rest, on: false });

  return (
    <form
      data-slot="ai-command"
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
      className={cn(
        "w-full max-w-lg overflow-hidden rounded-3xl bg-bg text-left text-sm text-fg shadow-[var(--shadow-tactile-raised)]",
        className,
      )}
    >
      <div className="relative h-16">
        <div
          ref={marks}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center overflow-hidden px-6 text-lg tracking-[-0.01em] whitespace-pre text-transparent"
        >
          {pieces.map((p, i) => (
            <span
              key={i}
              className={cn(p.on && "rounded-[6px] bg-brand/14 py-1")}
            >
              {p.text}
            </span>
          ))}
        </div>
        <input
          ref={input}
          value={text}
          onChange={(e) => change(e.target.value)}
          onScroll={(e) => marks.current?.scrollTo({ left: e.currentTarget.scrollLeft })}
          onKeyDown={(e) => e.key === "Escape" && change("")}
          aria-label={placeholder}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="absolute inset-0 w-full border-0 bg-transparent px-6 text-lg tracking-[-0.01em] outline-none placeholder:text-muted-foreground focus-visible:shadow-none"
        />
      </div>

      <div role="status" className="px-3 pb-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {!trimmed ? (
            <motion.ul
              key="examples"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              className="m-0 list-none p-0"
            >
              {examples.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => {
                      change(example);
                      input.current?.focus();
                    }}
                    className="h-10 w-full cursor-pointer truncate rounded-xl border-0 bg-transparent px-3 text-left text-body outline-none transition-colors hover:bg-surface hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </motion.ul>
          ) : what ? (
            <motion.div
              key={what.action}
              initial={{ opacity: 0, y: reduced ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={spring}
              className="flex items-center gap-4 rounded-2xl bg-surface p-3"
            >
              <motion.span
                key={state === "done" ? "done" : "icon"}
                initial={state === "done" && !reduced ? { scale: 0.7 } : false}
                animate={{ scale: 1 }}
                transition={pop}
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-xl transition-colors [&_svg]:size-5",
                  state === "done" ? "bg-success text-bg" : "bg-bg text-fg",
                )}
              >
                {state === "done" ? <CheckIcon weight="bold" aria-hidden="true" /> : what.icon}
              </motion.span>
              <div className="min-w-0 flex-1">
                <p className="m-0 font-medium">{state === "done" ? "Done" : what.action}</p>
                <p className="m-0 mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-body">
                  {what.parts.map((p) => (
                    <span key={p.label}>
                      <span className="text-muted-foreground">{p.label}</span> {p.value}
                    </span>
                  ))}
                  {what.missing ? <span className="text-muted-foreground">{what.missing}</span> : null}
                </p>
              </div>
              {state === "done" ? (
                <Btn size="sm" onClick={() => change("")}>
                  Do another
                </Btn>
              ) : (
                <Btn type="submit" tone="solid" size="sm" disabled={Boolean(what.missing) || state === "running"}>
                  {state === "running" ? "Doing it" : "Do it"}
                  <ArrowElbowDownLeftIcon weight="bold" className="size-3.5" aria-hidden="true" />
                </Btn>
              )}
            </motion.div>
          ) : (
            <motion.p
              key="nothing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.35 } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              className="m-0 px-3 py-2.5 text-muted-foreground"
            >
              Keep going. Say what and when.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
