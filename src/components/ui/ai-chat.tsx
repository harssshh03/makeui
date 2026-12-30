"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowClockwiseIcon, ArrowDownIcon, ArrowUpIcon, CheckIcon, CopyIcon, StopIcon } from "@phosphor-icons/react";

import { Btn, Glow, settle, still, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  from: "you" | "ai";
  text: string;
}

export interface AiChatProps {
  /** Yield the reply piece by piece. Stop when the signal says so. */
  onAsk: (question: string, history: ChatMessage[], signal: AbortSignal) => AsyncIterable<string>;
  /** Shown before the first message. */
  greeting?: string;
  /** Good first questions. */
  suggestions?: string[];
  /** A conversation to start from. */
  defaultMessages?: ChatMessage[];
  /** Text in the empty field. */
  placeholder?: string;
  className?: string;
}

/** A whole conversation in one box. Bring the function that answers. */
export function AiChat({
  onAsk,
  greeting = "What can I help with?",
  suggestions = [],
  defaultMessages = [],
  placeholder = "Ask a question",
  className,
}: AiChatProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : settle;
  const { copied, copy } = useCopy();
  const [messages, setMessages] = React.useState(defaultMessages);
  const [text, setText] = React.useState("");
  const [state, setState] = React.useState<"ready" | "waiting" | "writing" | "failed">("ready");
  const [away, setAway] = React.useState(false);
  const stop = React.useRef<AbortController | null>(null);
  const thread = React.useRef<HTMLDivElement>(null);
  const busy = state === "waiting" || state === "writing";

  React.useEffect(() => () => stop.current?.abort(), []);

  // Follow the reply, unless someone scrolled up to read.
  React.useEffect(() => {
    const box = thread.current;
    if (box && !away) box.scrollTop = box.scrollHeight;
  }, [messages, state, away]);

  const ask = async (question: string, history: ChatMessage[]) => {
    stop.current?.abort();
    const run = new AbortController();
    stop.current = run;
    const id = crypto.randomUUID();
    const asked = [...history, { id: crypto.randomUUID(), from: "you", text: question } satisfies ChatMessage];
    setMessages(asked);
    setAway(false);
    setState("waiting");
    try {
      let reply = "";
      for await (const piece of onAsk(question, history, run.signal)) {
        if (run.signal.aborted) return;
        reply += piece;
        setState("writing");
        setMessages([...asked, { id, from: "ai", text: reply }]);
      }
      if (!run.signal.aborted) setState("ready");
    } catch {
      if (!run.signal.aborted) setState("failed");
    }
  };
  const again = () => {
    const at = messages.findLastIndex((m) => m.from === "you");
    if (at >= 0) void ask(messages[at]!.text, messages.slice(0, at));
  };
  const send = () => {
    const question = text.trim();
    if (!question || busy) return;
    setText("");
    void ask(question, messages);
  };

  return (
    <section
      data-slot="ai-chat"
      aria-label="Chat"
      className={cn(
        "relative flex h-[30rem] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-bg text-left text-[15px] text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <div
        ref={thread}
        role="log"
        aria-live="polite"
        aria-busy={busy}
        tabIndex={0}
        onScroll={(e) => {
          const box = e.currentTarget;
          setAway(box.scrollHeight - box.scrollTop - box.clientHeight > 48);
        }}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5 pb-6 outline-none [mask-image:linear-gradient(to_bottom,#000_calc(100%-24px),transparent)] focus-visible:shadow-none sm:p-6"
      >
        {messages.length ? (
          messages.map((m, i) => {
            const last = i === messages.length - 1;
            return m.from === "you" ? (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: reduced ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={spring}
                className="ml-auto max-w-[82%] rounded-[20px] rounded-br-md bg-accent px-4 py-2.5 leading-relaxed whitespace-pre-wrap"
              >
                {m.text}
              </motion.div>
            ) : (
              <div key={m.id} className="group/reply max-w-[94%]">
                <Reply text={m.text} live={last && state === "writing"} />
                <div
                  className={cn(
                    "-ml-2 flex h-8 items-center pt-1 transition-opacity duration-150",
                    last && !busy ? "opacity-100" : "opacity-0 group-hover/reply:opacity-100 focus-within:opacity-100",
                    last && busy && "invisible",
                  )}
                >
                  <Btn tone="quiet" size="icon" aria-label="Copy" onClick={() => void copy(m.text)}>
                    <Swap id={copied === m.text ? "yes" : "no"}>
                      {copied === m.text ? <CheckIcon weight="bold" className="size-4" /> : <CopyIcon weight="bold" className="size-4" />}
                    </Swap>
                  </Btn>
                  {last ? (
                    <Btn tone="quiet" size="icon" aria-label="Try again" onClick={again}>
                      <ArrowClockwiseIcon weight="bold" className="size-4" />
                    </Btn>
                  ) : null}
                </div>
              </div>
            );
          })
        ) : (
          <div className="my-auto">
            <h3 className="m-0 text-2xl font-semibold tracking-[-0.025em] text-balance">{greeting}</h3>
            <ul className="m-0 mt-5 flex list-none flex-col items-start gap-1.5 p-0">
              {suggestions.map((s) => (
                <li key={s}>
                  <Btn className="h-auto min-h-9 rounded-2xl py-2 text-left text-sm whitespace-normal" onClick={() => void ask(s, [])}>
                    {s}
                  </Btn>
                </li>
              ))}
            </ul>
          </div>
        )}
        {state === "waiting" ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <Glow>Thinking</Glow>
          </motion.div>
        ) : null}
        {state === "failed" ? (
          <div className="flex items-center gap-3 text-body">
            That did not go through.
            <Btn size="sm" onClick={again}>Try again</Btn>
          </div>
        ) : null}
      </div>

      <div className="relative px-3 pb-3">
        <AnimatePresence>
          {away ? (
            <motion.button
              type="button"
              aria-label="Go to the newest message"
              onClick={() => setAway(false)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={spring}
              className="absolute -top-11 left-1/2 grid size-8 -translate-x-1/2 cursor-pointer place-items-center rounded-full border-0 bg-bg text-fg shadow-[var(--shadow-tactile-raised)] outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              <ArrowDownIcon weight="bold" className="size-4" aria-hidden="true" />
            </motion.button>
          ) : null}
        </AnimatePresence>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-end gap-1 rounded-[22px] bg-accent p-1.5"
        >
          <textarea
            rows={1}
            value={text}
            aria-label="Message"
            placeholder={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              send();
            }}
            className="block max-h-36 min-h-9 flex-1 resize-none border-0 bg-transparent px-3 py-1.5 text-base leading-6 outline-none [field-sizing:content] placeholder:text-muted-foreground focus-visible:shadow-none sm:text-[15px]"
          />
          <button
            type={busy ? "button" : "submit"}
            disabled={!busy && !text.trim()}
            onClick={
              busy
                ? () => {
                    stop.current?.abort();
                    setState("ready");
                  }
                : undefined
            }
            aria-label={busy ? "Stop" : "Send"}
            className={cn(
              "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 outline-none transition-[background-color,color,scale] duration-150 active:scale-[0.94] motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
              busy || text.trim() ? "tactile bg-key text-key-fg" : "cursor-default bg-transparent text-muted-foreground",
            )}
          >
            <Swap id={busy ? "stop" : "send"}>
              {busy ? <StopIcon weight="fill" className="size-4" /> : <ArrowUpIcon weight="bold" className="size-4" />}
            </Swap>
          </button>
        </form>
      </div>
    </section>
  );
}

/** Paragraphs and "- " lists. The newest words fade in while it is being written. */
function Reply({ text, live }: { text: string; live: boolean }) {
  return (
    <div className="space-y-3 leading-[1.65] text-pretty">
      {text.split(/\n{2,}/).map((block, b) => {
        const lines = block.split("\n");
        const list = lines.every((line) => /^- ?/.test(line));
        const Row = list ? "li" : "span";
        const rows = lines.map((line, l) => (
          <Row key={l} className={list ? "pl-1 marker:text-muted-foreground" : "block"}>
            {(list ? line.replace(/^- ?/, "") : line).split(/(?<=\s)/).map((word, w) => (
              <span key={w} className={live ? "animate-[chat-word_260ms_ease-out_both] motion-reduce:animate-none" : undefined}>
                {word}
              </span>
            ))}
          </Row>
        ));
        return list ? (
          <ul key={b} className="list-disc space-y-1.5 pl-5">
            {rows}
          </ul>
        ) : (
          <div key={b}>{rows}</div>
        );
      })}
      <style href="ai-chat" precedence="low">
        {"@keyframes chat-word{from{opacity:0}}"}
      </style>
    </div>
  );
}
