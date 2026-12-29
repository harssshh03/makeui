"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowClockwiseIcon, ArrowUpIcon } from "@phosphor-icons/react";

import { Btn, Glow, settle, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AiInlineEditProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Rewrites the selected words. You also get the whole text, so the result fits in. */
  onEdit: (selected: string, instruction: string, value: string) => Promise<string>;
  /** One press changes. */
  quick?: string[];
  /** Words to start with, already selected. */
  defaultSelected?: string;
  className?: string;
}

interface Span {
  from: number;
  to: number;
}

/** Word by word: what went, what came, what stayed. */
function diff(before: string, after: string) {
  const a = before.match(/\s+|[^\s]+/g) ?? [];
  const b = after.match(/\s+|[^\s]+/g) ?? [];
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i]![j] = a[i] === b[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  const out: { kind: "same" | "gone" | "new"; text: string }[] = [];
  const push = (kind: "same" | "gone" | "new", text: string) => {
    const last = out.at(-1);
    if (last?.kind === kind) last.text += text;
    else out.push({ kind, text });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push("same", a[i]!);
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && table[i + 1]![j]! >= table[i]![j + 1]!)) push("gone", a[i++]!);
    else push("new", b[j++]!);
  }
  return out;
}

/** Select some words and say what should change. You see the difference before you keep it. */
export function AiInlineEdit({
  value,
  onValueChange,
  onEdit,
  quick = ["Shorter", "Friendlier", "Fix mistakes"],
  defaultSelected,
  className,
}: AiInlineEditProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : settle;
  const box = React.useRef<HTMLDivElement>(null);
  const words = React.useRef<HTMLParagraphElement>(null);
  const mark = React.useRef<HTMLSpanElement>(null);
  const [span, setSpan] = React.useState<Span | null>(() => {
    const from = defaultSelected ? value.indexOf(defaultSelected) : -1;
    return from < 0 ? null : { from, to: from + defaultSelected!.length };
  });
  const [stage, setStage] = React.useState<"pick" | "working" | "review">("pick");
  const [asked, setAsked] = React.useState("");
  const [next, setNext] = React.useState("");
  const [text, setText] = React.useState("");
  const [place, setPlace] = React.useState<{ x: number; y: number } | null>(null);
  const run = React.useRef(0);
  const selected = span ? value.slice(span.from, span.to) : "";

  // Sit under the last line of the marked words, wherever they end up.
  React.useEffect(() => {
    if (!span || !box.current) return;
    const watch = new ResizeObserver(() => {
      const outer = box.current?.getBoundingClientRect();
      const lines = mark.current?.getClientRects();
      const last = lines?.[lines.length - 1];
      if (!outer || !last) return;
      const zoom = outer.width / (box.current!.offsetWidth || 1);
      setPlace({
        x: Math.max(0, Math.min((last.left - outer.left) / zoom, box.current!.offsetWidth - 316)),
        y: (last.bottom - outer.top) / zoom + 10,
      });
    });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [next, span, stage]);

  const close = () => {
    run.current++;
    setSpan(null);
    setPlace(null);
    setStage("pick");
    setText("");
  };
  const pick = () => {
    if (stage !== "pick") return;
    const selection = window.getSelection();
    const root = words.current;
    if (!selection?.rangeCount || !root) return;
    const range = selection.getRangeAt(0);
    if (range.collapsed || !root.contains(range.commonAncestorContainer)) {
      if (span && range.collapsed) close();
      return;
    }
    const before = range.cloneRange();
    before.selectNodeContents(root);
    before.setEnd(range.startContainer, range.startOffset);
    const raw = range.toString();
    const from = before.toString().length + (raw.length - raw.trimStart().length);
    if (!raw.trim()) return;
    setSpan({ from, to: from + raw.trim().length });
    selection.removeAllRanges();
  };
  const edit = async (instruction: string) => {
    const me = ++run.current;
    setAsked(instruction);
    setStage("working");
    try {
      const result = await onEdit(selected, instruction, value);
      if (me !== run.current) return;
      setNext(result);
      setStage("review");
    } catch {
      if (me === run.current) setStage("pick");
    }
  };
  const keep = () => {
    if (!span) return;
    onValueChange(value.slice(0, span.from) + next + value.slice(span.to));
    close();
  };

  return (
    <div
      ref={box}
      data-slot="ai-inline-edit"
      onKeyDown={(e) => e.key === "Escape" && span && close()}
      className={cn("relative w-full max-w-lg text-left text-fg", className)}
    >
      <p
        ref={words}
        tabIndex={0}
        aria-label="Text. Select some words to change them."
        onPointerUp={() => setTimeout(pick)}
        onKeyUp={(e) => e.shiftKey || pick()}
        className="m-0 rounded-lg text-[17px] leading-[1.75] whitespace-pre-wrap outline-none selection:bg-brand/25 focus-visible:shadow-none"
      >
        {span ? (
          <>
            {value.slice(0, span.from)}
            <span
              ref={mark}
              className={cn(
                "rounded-[5px] box-decoration-clone py-0.5 transition-colors duration-200",
                stage === "review" ? "bg-transparent" : "bg-brand/16",
              )}
            >
              {stage === "review" ? (
                diff(selected, next).map((part, i) =>
                  part.kind === "same" ? (
                    <React.Fragment key={i}>{part.text}</React.Fragment>
                  ) : part.kind === "gone" ? (
                    <del key={i} className="text-muted-foreground decoration-1">{part.text}</del>
                  ) : (
                    <motion.ins
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25, delay: i * 0.03 }}
                      className="rounded-[5px] bg-success/16 box-decoration-clone py-0.5 no-underline"
                    >
                      {part.text}
                    </motion.ins>
                  ),
                )
              ) : stage === "working" ? (
                <Glow>{selected}</Glow>
              ) : (
                selected
              )}
            </span>
            {value.slice(span.to)}
          </>
        ) : (
          value
        )}
      </p>

      <AnimatePresence>
        {span && place ? (
          <motion.div
            key="bar"
            role="group"
            aria-label="Change the selected words"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.96, y: place.y - 6, x: place.x }}
            animate={{ opacity: 1, scale: 1, y: place.y, x: place.x }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.97, transition: { duration: 0.12 } }}
            transition={spring}
            className="absolute top-0 left-0 z-10 w-79 max-w-full origin-top-left rounded-[20px] bg-bg p-1.5 text-sm shadow-[var(--shadow-tactile-raised)]"
          >
            {stage === "review" ? (
              <div className="flex items-center gap-1">
                <Btn tone="solid" autoFocus onClick={keep}>Keep it</Btn>
                <Btn tone="quiet" onClick={close}>Undo</Btn>
                <Btn tone="quiet" size="icon" aria-label="Try again" className="ml-auto size-9" onClick={() => void edit(asked)}>
                  <ArrowClockwiseIcon weight="bold" className="size-4" aria-hidden="true" />
                </Btn>
              </div>
            ) : (
              <>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (text.trim()) void edit(text.trim());
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    value={text}
                    disabled={stage === "working"}
                    onChange={(e) => setText(e.target.value)}
                    aria-label="What should change?"
                    placeholder={stage === "working" ? asked : "What should change?"}
                    className="h-9 min-w-0 flex-1 border-0 bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-sm"
                  />
                  <Btn type="submit" size="icon" tone={text.trim() ? "solid" : "quiet"} disabled={!text.trim() || stage === "working"} aria-label="Change it" className="rounded-[14px]">
                    <ArrowUpIcon weight="bold" className="size-4" aria-hidden="true" />
                  </Btn>
                </form>
                <div className="flex flex-wrap gap-1 pt-1">
                  {quick.map((q) => (
                    <Btn key={q} size="sm" disabled={stage === "working"} className="rounded-[14px]" onClick={() => void edit(q)}>
                      {q}
                    </Btn>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
