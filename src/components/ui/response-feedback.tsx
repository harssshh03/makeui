"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, ThumbsDownIcon, ThumbsUpIcon } from "@phosphor-icons/react";

import { Btn, pop, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Feedback {
  good: boolean;
  reasons: string[];
  note: string;
}

export interface ResponseFeedbackProps {
  /** Shown after a thumbs down. Four or fewer reads best. */
  reasons?: string[];
  /** Called right away for a thumbs up, and after Send for a thumbs down. */
  onSend?: (feedback: Feedback) => void;
  className?: string;
}

/** Two thumbs under a reply. A thumbs down asks what went wrong, once, and then leaves. */
export function ResponseFeedback({
  reasons = ["Not true", "Missed the point", "Too long", "Wrong tone"],
  onSend,
  className,
}: ResponseFeedbackProps) {
  const reduced = useReducedMotion();
  const [vote, setVote] = React.useState<"up" | "down" | null>(null);
  const [sent, setSent] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [note, setNote] = React.useState("");
  const asking = vote === "down" && !sent;
  const spring = reduced ? still : ({ type: "spring", duration: 0.42, bounce: 0.12 } as const);

  return (
    <motion.div
      layout={!reduced}
      data-slot="response-feedback"
      transition={spring}
      style={{ borderRadius: 18 }}
      className={cn(
        "inline-block max-w-full overflow-hidden bg-bg p-1 text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <motion.div layout={reduced ? false : "position"} transition={spring} className="flex h-9 items-center gap-0.5">
        {(["up", "down"] as const).map((way) => {
          const on = vote === way;
          const Icon = way === "up" ? ThumbsUpIcon : ThumbsDownIcon;
          return (
            <button
              key={way}
              type="button"
              aria-pressed={on}
              aria-label={way === "up" ? "Good reply" : "Bad reply"}
              onClick={() => {
                const next = on ? null : way;
                setVote(next);
                setPicked([]);
                setNote("");
                setSent(next === "up");
                if (next === "up") onSend?.({ good: true, reasons: [], note: "" });
              }}
              className={cn(
                "grid size-9 cursor-pointer place-items-center rounded-[14px] border-0 bg-transparent outline-none transition-[color,background-color,scale] duration-150 active:scale-90 motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
                on ? "text-fg" : "text-muted-foreground hover:bg-accent hover:text-fg",
              )}
            >
              <motion.span
                key={String(on)}
                initial={on && !reduced ? { rotate: way === "up" ? -22 : 22, scale: 0.8 } : false}
                animate={{ rotate: 0, scale: 1 }}
                transition={pop}
              >
                <Icon weight={on ? "fill" : "bold"} className="size-4.5" aria-hidden="true" />
              </motion.span>
            </button>
          );
        })}
        <span role="status" className="contents">
          <AnimatePresence mode="popLayout" initial={false}>
            {asking || sent ? (
              <motion.span
                key={asking ? "ask" : "thanks"}
                initial={{ opacity: 0, x: reduced ? 0 : -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={spring}
                className="flex items-center gap-1.5 pr-3 pl-1.5 font-medium"
              >
                {asking ? "What went wrong?" : vote === "up" ? "Glad it helped" : "Thanks, noted"}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>
      </motion.div>

      <AnimatePresence mode="popLayout" initial={false}>
        {asking ? (
          <motion.form
            key="form"
            layout={reduced ? false : "position"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.06 } }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              onSend?.({ good: false, reasons: picked, note: note.trim() });
            }}
            className="w-80 max-w-full p-2 pt-1"
          >
            <div className="flex flex-wrap gap-1.5">
              {reasons.map((reason) => {
                const on = picked.includes(reason);
                return (
                  <button
                    key={reason}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked(on ? picked.filter((r) => r !== reason) : [...picked, reason])}
                    className={cn(
                      "flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 text-[13px] font-medium outline-none transition-[background-color,color,scale] duration-150 active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)]",
                      on ? "tactile bg-key text-key-fg" : "bg-accent text-body hover:text-fg",
                    )}
                  >
                    {on ? <CheckIcon weight="bold" className="size-3" aria-hidden="true" /> : null}
                    {reason}
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex gap-1.5">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                aria-label="Tell us more"
                placeholder="Tell us more (optional)"
                className="h-9 min-w-0 flex-1 rounded-xl border-0 bg-accent px-3 text-base text-fg outline-none placeholder:text-muted-foreground focus-visible:bg-brand/10 sm:text-[13px]"
              />
              <Btn type="submit" tone="solid" disabled={!picked.length && !note.trim()}>
                Send
              </Btn>
            </div>
          </motion.form>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
