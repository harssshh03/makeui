"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowBendUpLeftIcon, ArrowCounterClockwiseIcon, CheckIcon, ClockIcon, CoffeeIcon } from "@phosphor-icons/react";

import { Btn, Face, Meter, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TriageMail {
  id: string;
  from: string;
  subject: string;
  time: string;
  body: string[];
}

export interface InboxTriageProps {
  mails: TriageMail[];
  /** Called for each one you deal with. */
  onAction?: (id: string, action: "done" | "later" | "reply") => void;
  className?: string;
}

type Move = { id: string; action: "done" | "later" };

/** E is done, H is later, R is reply, Z takes it back. The next mail is there before you look up. */
export function InboxTriage({ mails, onAction, className }: InboxTriageProps) {
  const spring = useSettle();
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const [moves, setMoves] = React.useState<Move[]>([]);
  const [pick, setPick] = React.useState(mails[0]?.id);
  const [reply, setReply] = React.useState<string | null>(null);
  const [way, setWay] = React.useState(1);
  const left = mails.filter((m) => !moves.some((x) => x.id === m.id));
  const at = Math.max(0, left.findIndex((m) => m.id === pick));
  const mail = left[at];

  const deal = (action: Move["action"]) => {
    if (!mail) return;
    setWay(action === "done" ? 1 : -1);
    setMoves([...moves, { id: mail.id, action }]);
    setPick((left[at + 1] ?? left[at - 1])?.id);
    setReply(null);
    onAction?.(mail.id, action);
  };
  const undo = () => {
    const last = moves.at(-1);
    if (!last) return;
    setMoves(moves.slice(0, -1));
    setPick(last.id);
  };
  const keys = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "e") deal("done");
    else if (k === "h") deal("later");
    else if (k === "z") undo();
    else if (k === "r" && mail) {
      setReply("");
      onAction?.(mail.id, "reply");
    } else if (k === "j" || e.key === "ArrowDown") setPick((left[at + 1] ?? mail)?.id);
    else if (k === "k" || e.key === "ArrowUp") setPick((left[at - 1] ?? mail)?.id);
    else return;
    e.preventDefault();
  };
  const key = (label: string, letter: string, icon: React.ReactNode, run: () => void, tone: "solid" | "soft" = "soft") => (
    <Btn tone={tone} onClick={run} className="h-10 flex-1 px-3.5 @2xl:flex-none">
      {icon}
      {label}
      <kbd className={cn("ml-0.5 hidden rounded-md px-1.5 font-sans text-xs leading-5 @xl:inline", tone === "solid" ? "bg-bg/20" : "bg-bg text-muted-foreground")}>{letter}</kbd>
    </Btn>
  );

  return (
    <div ref={box} data-slot="inbox-triage" tabIndex={-1} onKeyDown={keys} className={cn("@container h-full w-full bg-ground text-sm text-fg outline-none", className)}>
      <div className="flex h-full">
        <section aria-label="Waiting" className="hidden w-72 shrink-0 flex-col @2xl:flex">
          <header className="px-6 pt-5 pb-3">
            <h1 className="m-0 text-xl font-semibold tracking-[-0.025em]">{left.length ? `${left.length} to go` : "All clear"}</h1>
            <Meter value={moves.length / (mails.length || 1)} label="Dealt with" className="mt-3" />
          </header>
          <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto px-3 pb-3">
            <AnimatePresence initial={false}>
              {left.map((m) => (
                <motion.li key={m.id} exit={{ height: 0, opacity: 0 }} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} transition={spring} className="overflow-hidden">
                  <button type="button" aria-current={m.id === mail?.id} onClick={() => setPick(m.id)} className={cn("w-full cursor-pointer rounded-2xl border-0 bg-transparent px-3 py-2.5 text-left text-fg outline-none transition-colors focus-visible:bg-brand/12", m.id === mail?.id ? "bg-accent" : "hover:bg-accent/60")}>
                    <span className="flex justify-between gap-2">
                      <span className="truncate font-medium">{m.from}</span>
                      <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">{m.time}</span>
                    </span>
                    <span className="block truncate text-[13px] text-muted-foreground">{m.subject}</span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
        <main className="m-3 flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)] @2xl:ml-0">
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={way}>
              <motion.article
                key={mail?.id ?? "clear"}
                custom={way}
                variants={{ out: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d * 120, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }) }}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit="out"
                transition={spring}
                className="h-full w-full overflow-y-auto p-6 @4xl:p-10"
              >
                {mail ? (
                  <div className="mx-auto max-w-xl">
                    <div className="flex items-center gap-3">
                      <Face name={mail.from} className="size-10 text-sm" />
                      <span className="min-w-0 flex-1">
                        <b className="block truncate font-semibold">{mail.from}</b>
                        <span className="block text-[13px] text-muted-foreground tabular-nums">{mail.time}</span>
                      </span>
                    </div>
                    <h2 className="mt-6 mb-0 text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">{mail.subject}</h2>
                    {mail.body.map((p) => (
                      <p key={p} className="mt-4 mb-0 text-[15px] leading-relaxed text-body">
                        {p}
                      </p>
                    ))}
                    {reply !== null ? (
                      <motion.form
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={spring}
                        onSubmit={(e) => {
                          e.preventDefault();
                          deal("done");
                          box.current?.focus();
                        }}
                        className="mt-6 rounded-2xl bg-accent p-2"
                      >
                        <textarea
                          autoFocus
                          rows={3}
                          aria-label={`Answer ${mail.from}`}
                          placeholder={`Dear ${mail.from.split(" ")[0]}`}
                          value={reply}
                          onChange={(e) => setReply(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") {
                              setReply(null);
                              box.current?.focus();
                            }
                            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
                          }}
                          className="block w-full resize-none border-0 bg-transparent px-3 py-2 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-[15px]"
                        />
                        <div className="flex justify-end">
                          <Btn type="submit" tone="solid" disabled={!reply.trim()}>
                            Send and done
                          </Btn>
                        </div>
                      </motion.form>
                    ) : null}
                  </div>
                ) : (
                  <div className="grid h-full place-content-center justify-items-center text-center">
                    <span className="grid size-16 place-items-center rounded-3xl bg-success/14 text-success">
                      <CoffeeIcon weight="duotone" className="size-8" />
                    </span>
                    <h2 className="mt-5 mb-0 text-2xl font-semibold tracking-[-0.03em]">Nothing left</h2>
                    <p className="mt-1 mb-0 text-muted-foreground">
                      {moves.filter((m) => m.action === "done").length} done, {moves.filter((m) => m.action === "later").length} for later. Go outside.
                    </p>
                  </div>
                )}
              </motion.article>
            </AnimatePresence>
          </div>
          <footer className="flex flex-wrap items-center gap-1.5 p-3 pt-0 @2xl:justify-center">
            {mail ? (
              <>
                {key("Done", "E", <CheckIcon weight="bold" className="size-4" />, () => deal("done"), "solid")}
                {key("Later", "H", <ClockIcon weight="bold" className="size-4" />, () => deal("later"))}
                {key("Reply", "R", <ArrowBendUpLeftIcon weight="bold" className="size-4" />, () => setReply(""))}
              </>
            ) : null}
            {moves.length ? key("Undo", "Z", <ArrowCounterClockwiseIcon weight="bold" className="size-4" />, undo) : null}
          </footer>
        </main>
      </div>
    </div>
  );
}
