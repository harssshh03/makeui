"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { Face } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface MentionPerson {
  id: string;
  name: string;
  /** What they do, shown next to the name. */
  note?: string;
}

export interface MentionInputProps {
  people: MentionPerson[];
  /** The text, with mentions written as @Name. */
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  /** Where the list opens. */
  side?: "top" | "bottom";
  className?: string;
}

/** Type @ and pick with the arrows. Mentions keep their colour while you write on. */
export function MentionInput({ people, value, onValueChange, placeholder = "Write a comment", side = "bottom", className }: MentionInputProps) {
  const id = React.useId();
  const area = React.useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = React.useState(value.length);
  const [at, setAt] = React.useState(0);
  const [shut, setShut] = React.useState(-1);
  const names = React.useMemo(() => people.map((p) => p.name).sort((a, b) => b.length - a.length), [people]);
  const splitter = React.useMemo(
    () => new RegExp(`(@(?:${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}))(?!\\w)`, "g"),
    [names],
  );

  const before = value.slice(0, caret);
  const start = before.lastIndexOf("@");
  const query = start < 0 ? "" : before.slice(start + 1);
  const asking = start >= 0 && start !== shut && /(^|\s)$/.test(before.slice(0, start)) && query.length < 24 && !names.some((n) => query.startsWith(n));
  const found = asking ? people.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 4) : [];
  const current = Math.min(at, Math.max(0, found.length - 1));

  const pick = (person: MentionPerson) => {
    const next = `${value.slice(0, start)}@${person.name} ${value.slice(caret)}`;
    const end = start + person.name.length + 2;
    onValueChange(next);
    setCaret(end);
    setAt(0);
    requestAnimationFrame(() => {
      area.current?.focus();
      area.current?.setSelectionRange(end, end);
    });
  };
  const text = "m-0 min-h-20 w-full px-4 py-3 font-sans text-base leading-6 break-words whitespace-pre-wrap sm:text-sm sm:leading-6";

  return (
    <div data-slot="mention-input" className={cn("relative w-full text-left text-fg", className)}>
      <div className="relative grid rounded-2xl bg-accent transition-[background-color,box-shadow] duration-150 focus-within:bg-brand/10">
        <div aria-hidden="true" className={cn(text, "col-start-1 row-start-1")}>
          {value.split(splitter).map((part, i) =>
            part.startsWith("@") && names.includes(part.slice(1)) ? (
              <span key={i} className="rounded-[5px] bg-brand/14 text-brand-text shadow-[0_0_0_2px_color-mix(in_srgb,var(--brand)_14%,transparent)]">
                {part}
              </span>
            ) : (
              part
            ),
          )}{" "}
        </div>
        <textarea
          ref={area}
          value={value}
          placeholder={placeholder}
          aria-label={placeholder}
          role="combobox"
          aria-expanded={found.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={found[current] ? `${id}-${found[current].id}` : undefined}
          onChange={(e) => {
            onValueChange(e.target.value);
            setCaret(e.target.selectionStart);
            setAt(0);
            if (!e.target.value.includes("@")) setShut(-1);
          }}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
          onKeyDown={(e) => {
            if (!found.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setAt((current + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
            } else if (e.key === "Enter" || e.key === "Tab") {
              e.preventDefault();
              pick(found[current]!);
            } else if (e.key === "Escape") setShut(start);
          }}
          className={cn(text, "absolute inset-0 h-full resize-none overflow-hidden border-0 bg-transparent text-transparent caret-fg outline-none placeholder:text-muted-foreground")}
        />
      </div>
      <AnimatePresence>
        {found.length ? (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-label="People"
            initial={{ opacity: 0, y: side === "bottom" ? -4 : 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className={cn(
              "absolute inset-x-0 z-20 m-0 flex list-none flex-col rounded-[18px] bg-bg p-1.5 text-sm shadow-[var(--shadow-tactile-raised)]",
              side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
            )}
          >
            {found.map((person, i) => (
              <li key={person.id} id={`${id}-${person.id}`} role="option" aria-selected={i === current}>
                <button
                  type="button"
                  tabIndex={-1}
                  onPointerMove={() => setAt(i)}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    pick(person);
                  }}
                  className={cn("flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-2 text-left text-fg", i === current && "bg-accent")}
                >
                  <Face name={person.name} className="size-6 text-[10px]" />
                  <span className="flex-1 truncate font-medium">{person.name}</span>
                  <span className="text-xs text-muted-foreground">{person.note}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
