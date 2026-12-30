"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowBendUpLeftIcon, ArrowUpIcon, HeartIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Face, Fold, Glow, pop, useSettle, scrolls } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ThreadMessage {
  id: string;
  /** Leave it out for your own messages. */
  from?: string;
  text: string;
  time: string;
  /** The message this one answers. */
  answers?: string;
  /** Hearts and such, with how many. */
  marks?: Record<string, number>;
}

export interface ChatThreadProps {
  messages: ThreadMessage[];
  onSend: (text: string, answers?: string) => void;
  onMark?: (id: string, mark: string) => void;
  /** People who are writing right now. */
  typing?: string[];
  className?: string;
}

/** Messages from one person huddle together. Press the small arrow on one to answer exactly that. */
export function ChatThread({ messages, onSend, onMark, typing = [], className }: ChatThreadProps) {
  const spring = useSettle();
  const list = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const [text, setText] = React.useState("");
  const [to, setTo] = React.useState<string | null>(null);
  const [lit, setLit] = React.useState<string | null>(null);
  const find = (id?: string | null) => messages.find((m) => m.id === id);
  React.useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, typing.length]);
  React.useEffect(() => {
    if (!lit) return;
    const timer = setTimeout(() => setLit(null), 1100);
    return () => clearTimeout(timer);
  }, [lit]);
  const jump = (id: string) => {
    list.current?.querySelector(`[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    setLit(id);
  };
  return (
    <div data-slot="chat-thread" className={cn("flex h-[27rem] w-full max-w-sm flex-col overflow-hidden rounded-3xl bg-bg text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <div ref={list} role="log" aria-label="Messages" className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-4 pb-2", scrolls)}>
        <span className="mt-auto" />
        <AnimatePresence initial={false}>
          {messages.map((m, i) => {
            const mine = !m.from;
            const first = messages[i - 1]?.from !== m.from || i === 0;
            const last = messages[i + 1]?.from !== m.from;
            const about = find(m.answers);
            return (
              <motion.div
                key={m.id}
                data-id={m.id}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={spring}
                className={cn("group/line flex items-end gap-2", mine && "flex-row-reverse", first && i > 0 ? "mt-3.5" : "mt-0.5")}
              >
                {mine ? null : last ? <Face name={m.from!} className="size-7 text-[11px]" /> : <span className="w-7 shrink-0" />}
                <div className={cn("flex max-w-[76%] flex-col", mine ? "items-end" : "items-start")}>
                  {first && !mine ? <span className="mb-1 px-3 text-xs text-muted-foreground">{m.from}</span> : null}
                  {about ? (
                    <button type="button" onClick={() => jump(about.id)} className="mb-0.5 max-w-full cursor-pointer truncate rounded-xl border-0 bg-transparent px-3 py-1 text-left text-xs text-muted-foreground outline-none transition-colors hover:text-fg focus-visible:bg-brand/12">
                      <ArrowBendUpLeftIcon weight="bold" aria-hidden="true" className="mr-1 inline size-3" />
                      {about.text}
                    </button>
                  ) : null}
                  <span
                    className={cn(
                      "rounded-[18px] px-3.5 py-2 leading-snug transition-[background-color] duration-300",
                      mine ? "bg-[oklch(from_var(--brand)_0.54_c_h)] text-white" : "bg-accent",
                      lit === m.id && (mine ? "bg-brand/75" : "bg-brand/22"),
                      mine ? (last ? "rounded-br-md" : "rounded-r-md") : last ? "rounded-bl-md" : "rounded-l-md",
                      first && (mine ? "rounded-tr-[18px]" : "rounded-tl-[18px]"),
                    )}
                  >
                    {m.text}
                  </span>
                  {Object.keys(m.marks ?? {}).length || last ? (
                    <span className="mt-1 flex items-center gap-1.5 px-1.5 text-xs text-muted-foreground tabular-nums">
                      {last ? m.time : null}
                      {Object.entries(m.marks ?? {}).map(([mark, n]) => (
                        <motion.button key={mark} type="button" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={pop} aria-label={`${mark}, ${n}`} onClick={() => onMark?.(m.id, mark)} className="cursor-pointer rounded-full border-0 bg-accent px-1.5 py-0.5 text-xs text-fg outline-none hover:bg-line-strong focus-visible:bg-brand/20">
                          {mark} {n}
                        </motion.button>
                      ))}
                    </span>
                  ) : null}
                </div>
                <span className={cn("flex self-center opacity-0 transition-opacity duration-150 group-hover/line:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-60", mine && "flex-row-reverse")}>
                  <Btn
                    size="icon"
                    tone="quiet"
                    aria-label={`Answer: ${m.text}`}
                    onClick={() => {
                      setTo(m.id);
                      input.current?.focus();
                    }}
                    className="size-7"
                  >
                    <ArrowBendUpLeftIcon weight="bold" className="size-3.5" />
                  </Btn>
                  {onMark && !mine ? (
                    <Btn size="icon" tone="quiet" aria-label={`Heart: ${m.text}`} onClick={() => onMark(m.id, "❤️")} className="size-7">
                      <HeartIcon weight="bold" className="size-3.5" />
                    </Btn>
                  ) : null}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div role="status" className="h-6 pt-2 pl-9 text-xs text-muted-foreground">
          {typing.length ? <Glow>{typing.join(" and ")} {typing.length > 1 ? "are" : "is"} writing</Glow> : null}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onSend(text.trim(), to ?? undefined);
          setText("");
          setTo(null);
        }}
        className="m-2 mt-0 rounded-[18px] bg-accent p-1 transition-colors focus-within:bg-brand/10"
      >
        <Fold open={Boolean(to)} className="flex items-center gap-2 py-1 pr-1 pl-3 text-[13px] text-body">
          <ArrowBendUpLeftIcon weight="bold" aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{find(to)?.text}</span>
          <Btn size="icon" tone="quiet" aria-label="Do not answer this one" onClick={() => setTo(null)} className="size-7">
            <XIcon weight="bold" className="size-3" />
          </Btn>
        </Fold>
        <div className="flex items-center">
          <input ref={input} value={text} autoComplete="off" aria-label="Message" placeholder="Write something" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setTo(null)} className="h-9 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm" />
          <Btn type="submit" size="icon" tone="solid" aria-label="Send" disabled={!text.trim()} className="size-9 rounded-[14px]">
            <ArrowUpIcon weight="bold" className="size-4" />
          </Btn>
        </div>
      </form>
    </div>
  );
}
