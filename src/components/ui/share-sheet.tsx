"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, LinkIcon } from "@phosphor-icons/react";

import { Btn, Face, Panel, PanelHead, pop, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ShareSheetProps {
  /** The link that is shared. */
  url: string;
  /** What is shared. */
  title: string;
  /** People to send it to with one press. */
  people?: string[];
  /** Other places it can go. */
  apps?: { name: string; icon: React.ReactNode; onSelect?: () => void }[];
  onSend?: (person: string) => void;
  className?: string;
}

/** Press a face and it is on its way. A second press within a moment takes it back. */
export function ShareSheet({ url, title, people = [], apps = [], onSend, className }: ShareSheetProps) {
  const { copied, copy } = useCopy();
  const [sent, setSent] = React.useState<string[]>([]);
  const toggle = (name: string) => {
    if (sent.includes(name)) return setSent(sent.filter((n) => n !== name));
    setSent([...sent, name]);
    onSend?.(name);
  };
  return (
    <Panel data-slot="share-sheet" aria-label={`Share ${title}`} className={cn("max-w-88", className)}>
      <PanelHead title="Share" note={title} className="mb-4" />
      {people.length ? (
        <ul className="-mx-5 m-0 flex list-none gap-1 overflow-x-auto p-0 px-4 [scrollbar-width:none]">
          {people.map((name) => {
            const on = sent.includes(name);
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(name)}
                  className="flex w-17 cursor-pointer flex-col items-center gap-2 rounded-2xl border-0 bg-transparent px-1 py-2 text-xs text-fg outline-none transition-[scale] duration-150 focus-visible:shadow-[var(--focus-ring)] active:scale-95 motion-reduce:active:scale-100"
                >
                  <span className="relative">
                    <Face name={name} className="size-12 text-sm" />
                    <AnimatePresence>
                      {on ? (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          transition={pop}
                          className="absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-success text-bg shadow-[0_0_0_2.5px_var(--bg)]"
                        >
                          <CheckIcon weight="bold" className="size-3" />
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
                  <Swap id={on ? "sent" : "name"}>{on ? <span className="text-success">Sent</span> : name.split(" ")[0]}</Swap>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <div className="mt-3 flex items-center gap-2 rounded-2xl bg-accent p-1.5 pl-3.5">
        <LinkIcon className="size-4.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-body">{url.replace(/^https?:\/\//, "")}</span>
        <Btn tone="solid" onClick={() => void copy(url)}>
          <Swap id={copied ? "yes" : "no"}>{copied ? "Copied" : "Copy"}</Swap>
        </Btn>
      </div>
      {apps.length ? (
        <div className="mt-4 grid grid-cols-4 gap-1">
          {apps.map((app) => (
            <button
              key={app.name}
              type="button"
              onClick={app.onSelect}
              className="group flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-0 bg-transparent py-1.5 text-xs text-fg outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              <span className="grid size-11 place-items-center rounded-[14px] bg-accent transition-[background-color,scale] duration-150 group-hover:bg-line-strong group-active:scale-92">{app.icon}</span>
              {app.name}
            </button>
          ))}
        </div>
      ) : null}
    </Panel>
  );
}
