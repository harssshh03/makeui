"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpIcon, ChatCircleIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Glow, settle, still, useTyped, scrolls } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PanelContext {
  /** What is selected: "Fern Lake Cabin". */
  title: string;
  /** What kind of thing it is, or a detail. */
  note?: string;
  /** Questions that make sense for it. */
  asks: string[];
}

export interface AiSidePanelProps {
  /** Whether the panel shows. */
  open: boolean;
  /** Called by the close button and by Ask about this. */
  onOpenChange: (open: boolean) => void;
  /** What the person is looking at. The panel follows along when it changes. */
  context: PanelContext;
  /** Resolve with the answer. */
  onAsk: (question: string, context: PanelContext) => Promise<string>;
  /** The page it sits beside. */
  children: React.ReactNode;
  className?: string;
}

/** Help that sits beside the page and knows what is selected on it. */
export function AiSidePanel({ open, onOpenChange, context, onAsk, children, className }: AiSidePanelProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : settle;
  const [text, setText] = React.useState("");
  const [turns, setTurns] = React.useState<{ id: string; about: string; question: string; answer?: string }[]>([]);
  const thread = React.useRef<HTMLDivElement>(null);
  const busy = turns.some((t) => t.answer === undefined);

  const ask = async (question: string) => {
    const id = crypto.randomUUID();
    setText("");
    setTurns((now) => [...now, { id, about: context.title, question }]);
    const answer = await onAsk(question, context).catch(() => "That did not go through. Please ask again.");
    setTurns((now) => now.map((t) => (t.id === id ? { ...t, answer } : t)));
  };
  const follow = React.useCallback(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, []);
  React.useEffect(follow, [follow, turns]);

  return (
    <div
      data-slot="ai-side-panel"
      className={cn("@container relative flex w-full overflow-hidden text-left text-sm text-fg", className)}
    >
      <div className="relative min-w-0 flex-1 overflow-auto">
        {children}
        <AnimatePresence>
          {open ? null : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={spring}
              className="absolute right-4 bottom-4"
            >
              <Btn tone="solid" onClick={() => onOpenChange(true)}>
                <ChatCircleIcon weight="fill" className="size-4" aria-hidden="true" />
                Ask about this
              </Btn>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.aside
        aria-label="Assistant"
        inert={!open}
        initial={false}
        animate={{ width: open ? "var(--side)" : "0px" }}
        transition={spring}
        className="relative shrink-0 overflow-hidden [--side:100%] @max-lg:absolute @max-lg:inset-y-0 @max-lg:right-0 @lg:[--side:18rem]"
      >
        <div className="flex h-full w-[100cqw] flex-col bg-surface @lg:w-72">
          <header className="flex items-start gap-2 p-4 pb-2">
            <div className="min-w-0 flex-1 overflow-hidden">
              <p className="m-0 text-xs text-muted-foreground">Looking at</p>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={context.title}
                  initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduced ? 0 : -10 }}
                  transition={spring}
                  className="m-0 truncate text-[15px] font-semibold"
                >
                  {context.title}
                </motion.p>
              </AnimatePresence>
              {context.note ? <p className="m-0 truncate text-[13px] text-body">{context.note}</p> : null}
            </div>
            <Btn tone="quiet" size="icon" aria-label="Close" onClick={() => onOpenChange(false)}>
              <XIcon weight="bold" className="size-4" aria-hidden="true" />
            </Btn>
          </header>

          <div ref={thread} role="log" aria-live="polite" className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto p-4", scrolls)}>
            {turns.map((t) => (
              <div key={t.id} className="flex flex-col gap-1.5">
                <p className="m-0 font-medium">{t.question}</p>
                {t.answer === undefined ? <Glow>Having a look</Glow> : <Answer text={t.answer} onGrow={follow} />}
              </div>
            ))}
          </div>

          <div className="space-y-2 p-3">
            <div className="flex flex-col items-start gap-1">
              <AnimatePresence mode="popLayout" initial={false}>
                {context.asks
                  .filter((q) => !turns.some((t) => t.question === q && t.about === context.title))
                  .slice(0, 3)
                  .map((q, i) => (
                    <motion.div
                      key={context.title + q}
                      initial={{ opacity: 0, x: reduced ? 0 : 12 }}
                      animate={{ opacity: 1, x: 0, transition: { ...spring, delay: reduced ? 0 : i * 0.04 } }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="max-w-full"
                    >
                      <Btn size="sm" disabled={busy} className="max-w-full bg-bg" onClick={() => void ask(q)}>
                        <span className="truncate">{q}</span>
                      </Btn>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim() && !busy) void ask(text.trim());
              }}
              className="flex items-center gap-1 rounded-2xl bg-bg p-1 shadow-[var(--shadow-tactile-surface)]"
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label={`Ask about ${context.title}`}
                placeholder="Ask about this"
                className="h-8 min-w-0 flex-1 border-0 bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-[13px]"
              />
              <Btn type="submit" size="icon" tone={text.trim() ? "solid" : "quiet"} disabled={!text.trim() || busy} aria-label="Ask" className="rounded-xl">
                <ArrowUpIcon weight="bold" className="size-4" aria-hidden="true" />
              </Btn>
            </form>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}

function Answer({ text, onGrow }: { text: string; onGrow: () => void }) {
  const typed = useTyped(text, { every: 30 });
  React.useEffect(onGrow, [onGrow, typed.text]);
  return <p className="m-0 leading-relaxed text-body">{typed.text}</p>;
}
