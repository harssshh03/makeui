"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpIcon, FileIcon, PlusIcon, StopIcon, XIcon } from "@phosphor-icons/react";

import { Btn, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ComposerTool {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface ComposerMessage {
  text: string;
  files: File[];
  /** Ids of the tools that were switched on. */
  tools: string[];
}

export interface AiComposerProps {
  /** Called on Enter or the send button. The box clears itself. */
  onSend: (message: ComposerMessage) => void;
  /** A reply is being written. The send button turns into stop. */
  busy?: boolean;
  /** Called by the stop button, or Escape. */
  onStop?: () => void;
  /** Text in the empty box. */
  placeholder?: string;
  /** Switches below the text, like search or a deeper think. */
  tools?: ComposerTool[];
  /** File types to accept. Set to null to leave files out. */
  accept?: string | null;
  /** Sits beside the send button. A model picker fits well. */
  children?: React.ReactNode;
  className?: string;
}

interface Attached {
  id: string;
  file: File;
  url: string | null;
}

/** The box people type in. Drop or paste files, switch tools on, and stop a reply from the same button that sent it. */
export function AiComposer({
  onSend,
  busy = false,
  onStop,
  placeholder = "Ask for anything",
  tools = [],
  accept = "image/*,.pdf,.txt,.md,.csv",
  children,
  className,
}: AiComposerProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.35, bounce: 0 } as const);
  const [text, setText] = React.useState("");
  const [files, setFiles] = React.useState<Attached[]>([]);
  const [on, setOn] = React.useState<string[]>([]);
  const [over, setOver] = React.useState(false);
  const picker = React.useRef<HTMLInputElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const ready = Boolean(text.trim() || files.length);

  const add = (list: FileList | File[]) => {
    if (accept === null) return;
    const next = [...list].map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
    }));
    setFiles((now) => [...now, ...next]);
    box.current?.focus();
  };
  const drop = (gone: Attached) => {
    if (gone.url) URL.revokeObjectURL(gone.url);
    setFiles((now) => now.filter((f) => f !== gone));
  };
  const send = () => {
    if (!ready || busy) return;
    onSend({ text: text.trim(), files: files.map((f) => f.file), tools: on });
    files.forEach((f) => f.url && URL.revokeObjectURL(f.url));
    setText("");
    setFiles([]);
  };

  return (
    <form
      data-slot="ai-composer"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      onDragOver={(e) => {
        if (accept === null || !e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
      onDrop={(e) => {
        if (accept === null) return;
        e.preventDefault();
        setOver(false);
        add(e.dataTransfer.files);
      }}
      className={cn(
        "relative w-full max-w-xl rounded-[26px] bg-bg p-2 text-left text-fg shadow-[var(--shadow-tactile-surface)] transition-shadow duration-200 focus-within:shadow-[var(--shadow-tactile-raised)]",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {files.length ? (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring}
            className="m-0 flex list-none gap-2 overflow-x-auto p-0 px-1 pt-1 [scrollbar-width:none]"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {files.map((item) => (
                <motion.li
                  key={item.id}
                  layout={!reduced}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={spring}
                  className="group/file relative shrink-0 pb-1"
                >
                  {item.url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a local preview, never fetched
                    <img src={item.url} alt={item.file.name} className="block size-14 rounded-2xl object-cover" />
                  ) : (
                    <span className="flex h-14 max-w-48 items-center gap-2.5 rounded-2xl bg-surface pr-4 pl-3 text-[13px]">
                      <FileIcon weight="duotone" className="size-6 shrink-0 text-brand" aria-hidden="true" />
                      <span className="truncate">{item.file.name}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => drop(item)}
                    className="absolute top-1 right-1 grid size-5 cursor-pointer place-items-center rounded-full border-0 tactile bg-key text-key-fg opacity-0 outline-none transition-opacity group-hover/file:opacity-100 focus-visible:opacity-100 focus-visible:shadow-[var(--focus-ring)] pointer-coarse:opacity-100"
                  >
                    <XIcon weight="bold" className="size-2.5" aria-hidden="true" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        ) : null}
      </AnimatePresence>

      <textarea
        ref={box}
        rows={1}
        value={text}
        aria-label="Message"
        placeholder={over ? "Drop it here" : placeholder}
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => {
          if (!e.clipboardData.files.length) return;
          e.preventDefault();
          add(e.clipboardData.files);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && busy) onStop?.();
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
          e.preventDefault();
          send();
        }}
        className="block max-h-52 min-h-12 w-full resize-none border-0 bg-transparent px-3 pt-3 pb-2 text-base leading-6 text-fg outline-none [field-sizing:content] placeholder:text-muted-foreground focus-visible:shadow-none"
      />

      <div className="flex items-center gap-1">
        {accept === null ? null : (
          <>
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              accept={accept}
              onChange={(e) => {
                if (e.target.files) add(e.target.files);
                e.target.value = "";
              }}
            />
            <Btn tone="quiet" size="icon" aria-label="Add files" className="size-9 rounded-full" onClick={() => picker.current?.click()}>
              <PlusIcon weight="bold" className="size-4" aria-hidden="true" />
            </Btn>
          </>
        )}
        {tools.map((tool) => {
          const active = on.includes(tool.id);
          return (
            <motion.button
              key={tool.id}
              type="button"
              layout={!reduced}
              transition={spring}
              aria-pressed={active}
              aria-label={tool.label}
              title={tool.label}
              onClick={() => setOn(active ? on.filter((t) => t !== tool.id) : [...on, tool.id])}
              style={{ borderRadius: 18 }}
              className={cn(
                "flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 overflow-hidden border-0 text-[13px] font-medium whitespace-nowrap outline-none transition-colors duration-150 focus-visible:shadow-[var(--focus-ring)] [&_svg]:size-4 [&_svg]:shrink-0",
                active ? "bg-brand/12 px-3 text-brand" : "bg-transparent px-0 text-body hover:bg-accent hover:text-fg",
              )}
            >
              <motion.span layout={reduced ? false : "position"} transition={spring} className="grid place-items-center">
                {tool.icon}
              </motion.span>
              <AnimatePresence mode="popLayout" initial={false}>
                {active ? (
                  <motion.span
                    layout={reduced ? false : "position"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.06 } }}
                    className="max-sm:hidden"
                  >
                    {tool.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.button>
          );
        })}
        <span className="ml-auto flex items-center gap-1">
          {children}
          <button
            type={busy ? "button" : "submit"}
            onClick={busy ? onStop : undefined}
            disabled={!busy && !ready}
            aria-label={busy ? "Stop" : "Send"}
            className={cn(
              "grid size-9 cursor-pointer place-items-center rounded-full border-0 outline-none transition-[background-color,color,scale] duration-150 active:scale-[0.94] motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
              busy || ready ? "tactile bg-key text-key-fg" : "cursor-default bg-accent text-muted-foreground",
            )}
          >
            <Swap id={busy ? "stop" : "send"}>
              {busy ? (
                <StopIcon weight="fill" className="size-4" aria-hidden="true" />
              ) : (
                <ArrowUpIcon weight="bold" className="size-4" aria-hidden="true" />
              )}
            </Swap>
          </button>
        </span>
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[26px] bg-brand/8 opacity-0 transition-opacity duration-150",
          over && "opacity-100",
        )}
      />
    </form>
  );
}
