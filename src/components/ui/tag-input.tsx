"use client";

import * as React from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface TagInputProps {
  value: string[];
  onValueChange: (tags: string[]) => void;
  label: string;
  placeholder?: string;
  max?: number;
  /** Return a message to reject a tag, or nothing to accept it. */
  validate?: (tag: string) => string | undefined;
  className?: string;
}

/** Type and press Enter or comma. Paste a list to add many. Backspace removes the last. */
export function TagInput({
  value,
  onValueChange,
  label,
  placeholder = "Add a tag",
  max = 20,
  validate,
  className,
}: TagInputProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  const [draft, setDraft] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [bumped, setBumped] = React.useState<string | null>(null);
  const shake = useAnimationControls();

  const reject = (text: string) => {
    setMessage(text);
    if (!reduced) void shake.start({ x: [0, -5, 4, -2, 0], transition: { duration: 0.28 } });
  };

  const add = (raw: string) => {
    const next = [...value];
    let rejected = false;
    for (const part of raw.split(/[,\n]/)) {
      const tag = part.trim();
      if (!tag) continue;
      const twin = next.find((t) => t.toLowerCase() === tag.toLowerCase());
      const problem = twin
        ? `${twin} is already added`
        : next.length >= max
          ? `You can add up to ${max}`
          : validate?.(tag);
      if (problem) {
        rejected = true;
        reject(problem);
        if (twin) setBumped(twin);
        continue;
      }
      next.push(tag);
    }
    if (next.length !== value.length) onValueChange(next);
    if (!rejected) {
      setMessage("");
      setDraft("");
    }
  };

  const remove = (tag: string) => {
    onValueChange(value.filter((t) => t !== tag));
    setMessage("");
    input.current?.focus();
  };

  return (
    <div data-slot="tag-input" className={cn("w-full", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg">
        {label}
      </label>
      <motion.div
        animate={shake}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            input.current?.focus();
          }
        }}
        className={cn(
          "flex min-h-11 cursor-text flex-wrap items-center gap-1.5 rounded-xl bg-accent p-1.5 transition-[background-color,box-shadow] focus-within:bg-brand/10",
          message && "bg-destructive/10",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {value.map((tag) => (
            <motion.span
              key={tag}
              layout={reduced ? false : "position"}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: bumped === tag && !reduced ? [1, 1.06, 1] : 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={
                bumped === tag
                  ? { duration: 0.3 }
                  : { type: "spring", stiffness: 520, damping: 32 }
              }
              onAnimationComplete={() => {
                if (bumped === tag) setBumped(null);
              }}
              className="inline-flex h-8 max-w-full items-center rounded-lg bg-bg pl-2.5 shadow-[var(--shadow-tactile-surface)] text-[13px] font-medium text-fg"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => remove(tag)}
                className="ml-0.5 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
              >
                <XIcon className="size-3" aria-hidden="true" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          ref={input}
          id={id}
          value={draft}
          placeholder={value.length ? "" : placeholder}
          aria-invalid={Boolean(message)}
          aria-describedby={`${id}-message`}
          onChange={(event) => {
            setDraft(event.target.value);
            if (message) setMessage("");
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text");
            if (/[,\n]/.test(text)) {
              event.preventDefault();
              add(text);
            }
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if ((event.key === "Enter" || event.key === ",") && draft.trim()) {
              event.preventDefault();
              add(draft);
            } else if (event.key === "Backspace" && !draft && value.length) {
              onValueChange(value.slice(0, -1));
            }
          }}
          className="h-8 min-w-24 flex-1 border-0 bg-transparent px-1.5 text-base text-fg outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-sm"
        />
      </motion.div>
      <p
        id={`${id}-message`}
        role="status"
        className="mt-1.5 min-h-4 text-xs text-red-600 dark:text-red-400"
      >
        {message}
      </p>
    </div>
  );
}
