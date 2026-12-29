"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CaretLeftIcon, CheckIcon, CoffeeIcon, EnvelopeSimpleIcon, MagnifyingGlassIcon, NoteIcon, PhoneIcon } from "@phosphor-icons/react";

import { Btn, Face, field, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CrmContact {
  id: string;
  name: string;
  company: string;
  email: string;
  /** How warm it is, from first word to signed. */
  stage: "New" | "Talking" | "Close" | "Customer";
  /** What happens next, and when. */
  next: { what: string; when: string } | null;
  /** Newest first. */
  history: { id: string; kind: "call" | "mail" | "note" | "meeting"; text: string; when: string }[];
}

export interface CrmContactsProps {
  contacts: CrmContact[];
  onChange: (contacts: CrmContact[]) => void;
  className?: string;
}

const STAGES = ["All", "New", "Talking", "Close", "Customer"] as const;
const ICONS = { call: PhoneIcon, mail: EnvelopeSimpleIcon, note: NoteIcon, meeting: CoffeeIcon };

/** People on the left, one person on the right. The next step is always on top, because that is what you came for. */
export function CrmContacts({ contacts, onChange, className }: CrmContactsProps) {
  const id = React.useId();
  const spring = useSettle();
  const [find, setFind] = React.useState("");
  const [stage, setStage] = React.useState<(typeof STAGES)[number]>("All");
  const [on, setOn] = React.useState(contacts[0]?.id);
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const shown = contacts.filter((c) => (stage === "All" || c.stage === stage) && `${c.name} ${c.company}`.toLowerCase().includes(find.trim().toLowerCase()));
  const who = contacts.find((c) => c.id === on);
  const edit = (next: Partial<CrmContact>) => onChange(contacts.map((c) => (c.id === on ? { ...c, ...next } : c)));
  const log = (kind: "note" | "call", text: string) => who && edit({ history: [{ id: `${who.history.length + 1}`, kind, text, when: "Just now" }, ...who.history] });

  return (
    <div data-slot="crm-contacts" className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}>
      <div className="flex h-full">
        <section aria-label="People" className={cn("flex min-w-0 flex-1 flex-col", open && "hidden @2xl:flex")}>
          <header className="flex flex-wrap items-center gap-x-4 gap-y-3 px-6 pt-5 pb-3">
            <h1 className="m-0 mr-auto text-xl font-semibold tracking-[-0.025em]">
              People <span className="ml-1 text-sm font-normal tracking-normal text-muted-foreground tabular-nums">{shown.length}</span>
            </h1>
            <label className="flex h-9 w-52 items-center gap-2 rounded-xl bg-accent px-3 transition-colors focus-within:bg-brand/10">
              <MagnifyingGlassIcon weight="bold" className="size-4 text-muted-foreground" />
              <input type="search" aria-label="Find a person" placeholder="Find a person" value={find} onChange={(e) => setFind(e.target.value)} className="min-w-0 flex-1 border-0 bg-transparent p-0 text-fg outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
            </label>
          </header>
          <div role="group" aria-label="Stage" className="flex gap-1 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {STAGES.map((s) => (
              <button key={s} type="button" aria-pressed={stage === s} onClick={() => setStage(s)} className={cn("h-8 cursor-pointer rounded-lg border-0 bg-transparent px-2.5 text-[13px] font-medium whitespace-nowrap outline-none transition-colors focus-visible:bg-brand/12", stage === s ? "bg-accent text-fg" : "text-muted-foreground hover:text-fg")}>
                {s}
              </button>
            ))}
          </div>
          <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto px-3 pb-3">
            {shown.map((c) => (
              <li key={c.id} className="relative isolate">
                {on === c.id ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-2xl bg-accent" /> : null}
                <button
                  type="button"
                  aria-current={on === c.id}
                  onClick={() => {
                    setOn(c.id);
                    setOpen(true);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2.5 text-left text-fg outline-none focus-visible:bg-brand/12"
                >
                  <Face name={c.name} className="size-9" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className="block truncate text-[13px] text-muted-foreground">{c.company}</span>
                  </span>
                  <span className="hidden min-w-0 flex-1 @xl:block">
                    <span className={cn("block truncate", !c.next && "text-muted-foreground")}>{c.next?.what ?? "Nothing planned"}</span>
                    <span className={cn("block text-[13px]", c.next?.when.startsWith("Late") ? "text-destructive" : "text-muted-foreground")}>{c.next?.when}</span>
                  </span>
                  <span className="hidden w-18 text-right text-[13px] text-muted-foreground @4xl:block">{c.stage}</span>
                </button>
              </li>
            ))}
            {shown.length ? null : <li className="px-3 py-16 text-center text-muted-foreground">Nobody by that name here.</li>}
          </ul>
        </section>
        {who ? (
          <aside aria-label={who.name} className={cn("m-3 ml-0 hidden w-full flex-col overflow-y-auto rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)] @2xl:flex @2xl:w-80 @5xl:w-96", open && "ml-3 flex @2xl:ml-0")}>
            <div className="p-5">
              <Btn size="sm" tone="quiet" onClick={() => setOpen(false)} className="mb-3 -ml-2 @2xl:hidden">
                <CaretLeftIcon weight="bold" className="size-3.5" /> People
              </Btn>
              <div className="flex items-center gap-3.5">
                <Face name={who.name} className="size-13 text-base" />
                <div className="min-w-0">
                  <h2 className="m-0 truncate text-lg leading-tight font-semibold tracking-[-0.02em]">{who.name}</h2>
                  <p className="m-0 truncate text-muted-foreground">{who.company}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-1.5">
                <Btn className="flex-1" onClick={() => log("call", "Called, talked for a while")}>
                  <PhoneIcon className="size-4" /> Call
                </Btn>
                <Btn className="flex-1" onClick={() => log("note", `Wrote to ${who.email}`)}>
                  <EnvelopeSimpleIcon className="size-4" /> Mail
                </Btn>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-accent p-3">
                <button
                  type="button"
                  disabled={!who.next}
                  aria-label={who.next ? `Done: ${who.next.what}` : "Nothing planned"}
                  onClick={() => {
                    if (!who.next) return;
                    edit({ next: null, history: [{ id: `${who.history.length + 1}`, kind: "note", text: `Done: ${who.next.what}`, when: "Just now" }, ...who.history] });
                  }}
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-line-strong p-0 text-transparent outline-none transition-colors hover:bg-success hover:text-white focus-visible:bg-success focus-visible:text-white disabled:pointer-events-none"
                >
                  <CheckIcon weight="bold" className="size-3.5" />
                </button>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{who.next?.what ?? "Nothing planned"}</span>
                  <span className={cn("block text-[13px]", who.next?.when.startsWith("Late") ? "text-destructive" : "text-muted-foreground")}>{who.next?.when ?? "Enjoy the quiet"}</span>
                </span>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                log("note", note.trim());
                setNote("");
              }}
              className="px-5"
            >
              <input aria-label="Write a note" placeholder="Write a note" value={note} onChange={(e) => setNote(e.target.value)} className={field} />
            </form>
            <ol className="m-0 list-none p-5 pt-4">
              <AnimatePresence initial={false}>
                {who.history.map((h) => {
                  const Icon = ICONS[h.kind];
                  return (
                    <motion.li key={`${who.id}${h.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} transition={spring} className="overflow-hidden">
                      <div className="flex gap-3 py-2">
                        <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0">
                          <span className="block leading-snug">{h.text}</span>
                          <span className="block text-[13px] text-muted-foreground">{h.when}</span>
                        </span>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ol>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
