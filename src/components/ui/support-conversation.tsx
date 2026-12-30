"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, InfoIcon } from "@phosphor-icons/react";

import { Btn, Choice, Face, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SupportMessage {
  id: string;
  from: "them" | "us" | "note";
  text: string;
  time: string;
}

export interface SupportConversationProps {
  customer: {
    name: string;
    /** Such as “Crew plan, since 2023”. */
    plan: string;
    facts: { label: string; value: string }[];
    orders: { what: string; when: string; state: string }[];
  };
  subject: string;
  messages: SupportMessage[];
  onSend: (message: { from: "us" | "note"; text: string }) => void;
  /** Answers you give often. */
  ready: { name: string; text: string }[];
  /** Shows that they are writing. */
  typing?: boolean;
  className?: string;
}

/** Notes for colleagues are yellow, so nobody sends one to a customer by accident. */
export function SupportConversation({ customer, subject, messages, onSend, ready, typing = false, className }: SupportConversationProps) {
  const spring = useSettle();
  const end = React.useRef<HTMLDivElement>(null);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const [kind, setKind] = React.useState<"us" | "note">("us");
  const [text, setText] = React.useState("");
  const [solved, setSolved] = React.useState(false);
  const [side, setSide] = React.useState(false);
  React.useEffect(() => {
    end.current?.parentElement?.scrollTo({ top: end.current.parentElement.scrollHeight, behavior: "smooth" });
  }, [messages.length, typing]);
  const send = () => {
    if (!text.trim()) return;
    onSend({ from: kind, text: text.trim() });
    setText("");
    setKind("us");
  };
  const first = customer.name.split(" ")[0];
  return (
    <div data-slot="support-conversation" className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}>
      <div className="flex h-full gap-3 p-3">
        <section aria-label="Conversation" className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]">
          <header className="flex items-center gap-3 px-5 pt-4 pb-3">
            <Face name={customer.name} className="size-10 text-sm" />
            <span className="min-w-0 flex-1">
              <h1 className="m-0 truncate text-base leading-tight font-semibold tracking-[-0.015em]">{subject}</h1>
              <span className="block truncate text-[13px] text-muted-foreground">{customer.name}</span>
            </span>
            <Btn size="icon" tone="quiet" aria-label={`About ${first}`} aria-expanded={side} onClick={() => setSide(!side)} className="size-9 @3xl:hidden">
              <InfoIcon className="size-5" />
            </Btn>
            <Btn aria-pressed={solved} onClick={() => setSolved(!solved)} className={cn("min-w-24", solved && "bg-success/14 text-success hover:bg-success/20")}>
              <Swap id={solved ? "yes" : "no"}>
                {solved ? (
                  <>
                    <CheckIcon weight="bold" className="size-4" /> Solved
                  </>
                ) : (
                  "Solve"
                )}
              </Swap>
            </Btn>
          </header>
          <div role="log" aria-label="Messages" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-3">
            <span className="mt-auto" />
            <AnimatePresence initial={false}>
              {messages.map((m, i) => {
                const mine = m.from !== "them";
                const last = messages[i + 1]?.from !== m.from;
                return (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring} className={cn("flex max-w-[78%] flex-col", mine ? "self-end items-end" : "items-start", last ? "mb-4" : "mb-1")}>
                    <span
                      className={cn(
                        "rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed",
                        m.from === "us" ? "bg-[oklch(from_var(--brand)_0.54_c_h)] text-white" : m.from === "note" ? "bg-[#ffeeb0] text-[#4a3b0a] dark:bg-[#4b3f17] dark:text-[#ffeeb0]" : "bg-accent",
                        last && (mine ? "rounded-br-md" : "rounded-bl-md"),
                      )}
                    >
                      {m.text}
                    </span>
                    {last ? (
                      <span className="mt-1 px-1.5 text-xs text-muted-foreground tabular-nums">
                        {m.from === "note" ? "Only we see this, " : ""}
                        {m.time}
                      </span>
                    ) : null}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {typing ? (
              <span role="status" className="mb-4 flex h-10 w-fit items-center gap-1 rounded-[20px] rounded-bl-md bg-accent px-4">
                <span className="sr-only">{first} is writing</span>
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.16 }} className="size-1.5 rounded-full bg-fg" />
                ))}
              </span>
            ) : null}
            <div ref={end} />
          </div>
          <div className="p-3 pt-0">
            <div className="flex gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none]">
              {ready.map((r) => (
                <Btn
                  key={r.name}
                  size="sm"
                  onClick={() => {
                    setText(r.text.replace("{name}", first ?? ""));
                    area.current?.focus();
                  }}
                >
                  {r.name}
                </Btn>
              ))}
            </div>
            <div className={cn("rounded-[20px] p-2 transition-colors duration-200", kind === "note" ? "bg-[#ffeeb0]/60 dark:bg-[#4b3f17]/60" : "bg-accent focus-within:bg-brand/8")}>
              <textarea
                ref={area}
                rows={2}
                value={text}
                aria-label={kind === "note" ? "Note for colleagues" : `Answer ${first}`}
                placeholder={kind === "note" ? "A note for colleagues" : `Answer ${first}`}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  send();
                }}
                className="block w-full resize-none border-0 bg-transparent px-2.5 py-1.5 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-[15px]"
              />
              <div className="flex items-center justify-between">
                <Choice
                  label="Who sees it"
                  value={kind}
                  onValueChange={setKind}
                  options={[
                    { value: "us", label: "Answer" },
                    { value: "note", label: "Note" },
                  ]}
                />
                <Btn tone="solid" disabled={!text.trim()} onClick={send}>
                  {kind === "note" ? "Keep note" : "Send"}
                </Btn>
              </div>
            </div>
          </div>
        </section>
        <aside aria-label={`About ${first}`} className={cn("hidden w-64 shrink-0 flex-col overflow-y-auto px-3 py-4 @3xl:flex @5xl:w-72", side && "flex w-56")}>
          <Face name={customer.name} className="size-14 text-lg" />
          <h2 className="mt-3 mb-0 text-lg leading-tight font-semibold tracking-[-0.02em]">{customer.name}</h2>
          <p className="m-0 text-muted-foreground">{customer.plan}</p>
          <dl className="mx-0 mt-6 mb-0 flex flex-col gap-3.5">
            {customer.facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[13px] text-muted-foreground">{f.label}</dt>
                <dd className="m-0">{f.value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-7 mb-1 text-[13px] font-normal text-muted-foreground">Bought</h3>
          <ul className="m-0 list-none p-0">
            {customer.orders.map((o) => (
              <li key={o.what} className="flex items-baseline justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{o.what}</span>
                  <span className="block text-[13px] text-muted-foreground">{o.when}</span>
                </span>
                <span className="text-[13px] whitespace-nowrap text-body">{o.state}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
