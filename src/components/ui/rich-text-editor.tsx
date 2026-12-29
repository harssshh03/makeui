"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { LinkIcon, ListBulletsIcon, TextBIcon, TextItalicIcon, TextStrikethroughIcon } from "@phosphor-icons/react";

import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface RichTextEditorProps {
  /** HTML to start with. Only use text you trust. */
  defaultValue?: string;
  /** Runs on every change with the HTML. */
  onChange?: (html: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

const TOOLS = [
  { cmd: "bold", name: "Bold", key: "B", icon: TextBIcon },
  { cmd: "italic", name: "Italic", key: "I", icon: TextItalicIcon },
  { cmd: "strikeThrough", name: "Strike", key: "", icon: TextStrikethroughIcon },
  { cmd: "insertUnorderedList", name: "List", key: "", icon: ListBulletsIcon },
] as const;

/** Select words and the tools come to you. Type “- ” for a list. Pasted text arrives plain. */
export function RichTextEditor({ defaultValue = "", onChange, label = "Text", placeholder = "Start writing", className }: RichTextEditorProps) {
  const spring = useSettle();
  const box = React.useRef<HTMLDivElement>(null);
  const page = React.useRef<HTMLDivElement>(null);
  const kept = React.useRef<Range | null>(null);
  const [spot, setSpot] = React.useState<{ x: number; y: number } | null>(null);
  const [on, setOn] = React.useState<string[]>([]);
  const [link, setLink] = React.useState<string | null>(null);
  const [empty, setEmpty] = React.useState(!defaultValue);
  const start = React.useRef(defaultValue);

  React.useEffect(() => {
    if (page.current) page.current.innerHTML = start.current;
  }, []);

  React.useEffect(() => {
    const look = () => {
      const picked = document.getSelection();
      if (!picked || !page.current?.contains(picked.anchorNode)) return;
      if (picked.isCollapsed) return setSpot(null);
      const at = picked.getRangeAt(0).getBoundingClientRect();
      const home = box.current!.getBoundingClientRect();
      kept.current = picked.getRangeAt(0).cloneRange();
      setSpot({ x: Math.min(home.width - 110, Math.max(110, at.left - home.left + at.width / 2)), y: at.top - home.top });
      setOn(TOOLS.filter((t) => document.queryCommandState(t.cmd)).map((t) => t.cmd));
      setLink(null);
    };
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, []);

  const tell = () => {
    const html = page.current?.innerHTML ?? "";
    setEmpty(!page.current?.textContent && !html.includes("<li>"));
    onChange?.(html);
  };
  // The browser's own commands keep undo working, which hand-made changes to the page do not.
  const run = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    setOn(TOOLS.filter((t) => document.queryCommandState(t.cmd)).map((t) => t.cmd));
    tell();
  };
  const addLink = () => {
    const picked = document.getSelection();
    if (kept.current) {
      picked?.removeAllRanges();
      picked?.addRange(kept.current);
    }
    const to = link?.trim();
    if (to && !/^\s*javascript:/i.test(to)) run("createLink", /^[a-z]+:|^\//i.test(to) ? to : `https://${to}`);
    setLink(null);
    setSpot(null);
  };

  return (
    <div ref={box} data-slot="rich-text-editor" className={cn("relative w-full text-left text-fg", className)}>
      <div
        ref={page}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        onInput={tell}
        onBlur={(e) => !box.current?.contains(e.relatedTarget) && setSpot(null)}
        onPaste={(e) => {
          e.preventDefault();
          run("insertText", e.clipboardData.getData("text/plain"));
        }}
        onKeyDown={(e) => {
          const picked = document.getSelection();
          if (e.key === " " && picked?.anchorNode?.textContent?.slice(0, picked.anchorOffset) === "-") {
            e.preventDefault();
            document.execCommand("delete");
            run("insertUnorderedList");
          }
        }}
        className="min-h-40 rounded-2xl px-1 text-base leading-7 outline-none [&_a]:text-brand-text [&_a]:underline [&_a]:underline-offset-3 [&_li]:my-1 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:marker:text-muted-foreground"
      />
      {empty ? <p className="pointer-events-none absolute top-0 left-1 m-0 text-base leading-7 text-muted-foreground">{placeholder}</p> : null}
      <AnimatePresence>
        {spot ? (
          <motion.div
            role="toolbar"
            aria-label="Text style"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, left: spot.x, top: spot.y - 52 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={spring}
            style={{ x: "-50%" }}
            className="absolute z-10 flex h-11 items-center gap-0.5 rounded-[14px] bg-bg px-1.5 text-fg shadow-[var(--shadow-tactile-raised)]"
          >
            {link === null ? (
              <>
                {TOOLS.map((tool) => (
                  <Btn
                    key={tool.cmd}
                    size="icon"
                    tone="quiet"
                    aria-label={tool.name}
                    aria-pressed={on.includes(tool.cmd)}
                    aria-keyshortcuts={tool.key ? `Control+${tool.key}` : undefined}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => run(tool.cmd)}
                    className={on.includes(tool.cmd) ? "bg-accent text-brand-text" : undefined}
                  >
                    <tool.icon weight="bold" className="size-4" />
                  </Btn>
                ))}
                <Btn size="icon" tone="quiet" aria-label="Link" onPointerDown={(e) => e.preventDefault()} onClick={() => setLink("")}>
                  <LinkIcon weight="bold" className="size-4" />
                </Btn>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addLink();
                }}
                className="flex items-center gap-1"
              >
                <input
                  autoFocus
                  aria-label="Link address"
                  placeholder="Paste a link"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && setLink(null)}
                  className="h-8 w-40 border-0 bg-transparent px-2 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
                />
                <Btn size="sm" tone="solid" type="submit">
                  Add
                </Btn>
              </form>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
