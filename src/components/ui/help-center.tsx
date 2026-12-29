"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaretLeftIcon, CaretRightIcon, CheckIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";

import { Btn, Face, Spin, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface HelpArticle {
  id: string;
  topic: string;
  title: string;
  /** Short paragraphs or steps. */
  body: string[];
}

export interface HelpCenterProps {
  title: string;
  articles: HelpArticle[];
  topics: { name: string; text: string; icon: React.ReactNode }[];
  /** Who answers when nothing here does. */
  person: { name: string; hours: string; open: boolean };
  onAsk: (question: string) => Promise<void>;
  className?: string;
}

/** The answer shows while you type. If there is none, your question goes to a person without typing it again. */
export function HelpCenter({ title, articles, topics, person, onAsk, className }: HelpCenterProps) {
  const reduced = useReducedMotion();
  const [find, setFind] = React.useState("");
  const [topic, setTopic] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState<string | null>(null);
  const [ask, setAsk] = React.useState<"idle" | "busy" | "sent">("idle");
  const [good, setGood] = React.useState<boolean | null>(null);
  const q = find.trim().toLowerCase();
  const list = articles.filter((a) => (!topic || a.topic === topic) && (!q || q.split(/\s+/).every((w) => `${a.title} ${a.body.join(" ")}`.toLowerCase().includes(w))));
  const article = articles.find((a) => a.id === open);
  const view = article ? "article" : q || topic ? "list" : "home";
  const row = "flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-0 bg-transparent px-4 py-3 text-left text-[15px] text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12";
  const rows = (items: HelpArticle[]) =>
    items.map((a) => (
      <li key={a.id}>
        <button
          type="button"
          onClick={() => {
            setOpen(a.id);
            setGood(null);
          }}
          className={row}
        >
          {a.title}
          <CaretRightIcon weight="bold" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </li>
    ));
  return (
    <div data-slot="help-center" className={cn("@container h-full w-full overflow-y-auto bg-ground text-sm text-fg", className)}>
      <div className="mx-auto max-w-3xl px-5 pt-12 pb-10 @3xl:pt-16">
        <h1 className="m-0 text-center text-3xl font-semibold tracking-[-0.04em] text-balance @3xl:text-4xl">{title}</h1>
        <label className="mx-auto mt-6 flex h-13 max-w-xl items-center gap-3 rounded-2xl bg-bg px-4 shadow-[var(--shadow-tactile-surface)] transition-colors focus-within:bg-[color-mix(in_srgb,var(--brand)_8%,var(--bg))]">
          <MagnifyingGlassIcon weight="bold" className="size-5 text-muted-foreground" />
          <input
            type="search"
            aria-label="Ask in your own words"
            placeholder="Ask in your own words"
            value={find}
            onChange={(e) => {
              setFind(e.target.value);
              setOpen(null);
              setAsk("idle");
            }}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {find ? (
            <Btn size="icon" tone="quiet" aria-label="Clear" onClick={() => setFind("")}>
              <XIcon weight="bold" className="size-3.5" />
            </Btn>
          ) : null}
        </label>

        <motion.div key={view + (topic ?? "") + (open ?? "")} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} className="mt-9">
          {view === "home" ? (
            <>
              <ul className="m-0 grid list-none gap-3 p-0 @md:grid-cols-2 @3xl:grid-cols-3">
                {topics.map((t) => (
                  <li key={t.name}>
                    <button type="button" onClick={() => setTopic(t.name)} className="h-full w-full cursor-pointer rounded-3xl border-0 bg-bg p-5 text-left text-fg shadow-[var(--shadow-tactile-surface)] outline-none transition-[box-shadow,scale] duration-200 hover:shadow-[var(--shadow-tactile-raised)] focus-visible:shadow-[var(--focus-ring)] active:scale-[0.98]">
                      <span className="text-brand-text [&>svg]:size-6">{t.icon}</span>
                      <span className="mt-3 block text-[15px] font-semibold tracking-[-0.01em]">{t.name}</span>
                      <span className="mt-0.5 block leading-snug text-muted-foreground">{t.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <h2 className="mt-9 mb-1 px-4 text-[13px] font-normal text-muted-foreground">Asked most this week</h2>
              <ul className="m-0 list-none p-0">{rows(articles.slice(0, 4))}</ul>
            </>
          ) : (
            <>
              <Btn
                tone="quiet"
                size="sm"
                className="mb-2 ml-1.5"
                onClick={() => {
                  if (open) return setOpen(null);
                  setTopic(null);
                  setFind("");
                }}
              >
                <CaretLeftIcon weight="bold" className="size-3.5" />
                {open ? (topic ?? "Answers") : "All topics"}
              </Btn>
              {article ? (
                <article className="rounded-3xl bg-bg p-6 shadow-[var(--shadow-tactile-surface)] @3xl:p-8">
                  <h2 className="m-0 text-2xl font-semibold tracking-[-0.03em]">{article.title}</h2>
                  {article.body.map((p) => (
                    <p key={p} className="mt-3 mb-0 max-w-[60ch] text-[15px] leading-relaxed text-body">
                      {p}
                    </p>
                  ))}
                  <div className="mt-7 flex items-center gap-2 text-muted-foreground">
                    {good === null ? (
                      <>
                        <span className="mr-1">Did that help?</span>
                        <Btn size="sm" onClick={() => setGood(true)}>
                          Yes
                        </Btn>
                        <Btn size="sm" onClick={() => setGood(false)}>
                          No
                        </Btn>
                      </>
                    ) : (
                      <span role="status">{good ? "Good to hear." : `Sorry. Ask ${person.name.split(" ")[0]} below.`}</span>
                    )}
                  </div>
                </article>
              ) : (
                <ul className="m-0 list-none p-0">
                  {rows(list)}
                  {list.length ? null : <li className="px-4 py-6 text-[15px] text-muted-foreground">Nothing written about that yet. A person can help.</li>}
                </ul>
              )}
            </>
          )}
        </motion.div>

        <section aria-label="Ask a person" className="mt-8 flex flex-wrap items-center gap-4 rounded-3xl bg-accent p-5">
          <span className="relative">
            <Face name={person.name} className="size-12 text-base" />
            <span className={cn("absolute right-0 bottom-0 size-3 rounded-full", person.open ? "bg-success" : "bg-line-strong")} />
          </span>
          <span className="min-w-40 flex-1">
            <b className="block text-[15px] font-semibold tracking-[-0.01em]">{ask === "sent" ? "Sent. You will get a mail" : `Or ask ${person.name.split(" ")[0]}`}</b>
            <span className="block text-muted-foreground">{ask === "sent" ? `“${find.trim() || article?.title || "Hello"}”` : person.hours}</span>
          </span>
          <Btn
            tone="solid"
            disabled={ask !== "idle"}
            onClick={async () => {
              setAsk("busy");
              await onAsk(find.trim() || article?.title || "");
              setAsk("sent");
            }}
            className="h-10 min-w-28 px-4 disabled:opacity-100"
          >
            <Swap id={ask}>{ask === "busy" ? <Spin /> : ask === "sent" ? <CheckIcon weight="bold" className="size-4" /> : q ? "Send my question" : "Write to me"}</Swap>
          </Btn>
        </section>
      </div>
    </div>
  );
}
