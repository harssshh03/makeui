"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Btn, Mark, still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FeedbackMorphProps {
  /** Words on the closed button. */
  label?: string;
  placeholder?: string;
  /** Resolve when it has been sent. */
  onSend: (text: string) => Promise<void>;
  className?: string;
}

/** One shape from start to finish: a button, a note, then a thank you. */
export function FeedbackMorph({
  label = "Feedback",
  placeholder = "What could be better?",
  onSend,
  className,
}: FeedbackMorphProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ type: "spring", duration: 0.5, bounce: 0.14 } as const);
  const [stage, setStage] = React.useState<"closed" | "open" | "sending" | "thanks">("closed");
  const [text, setText] = React.useState("");
  const size = { closed: { width: 118, height: 40 }, open: { width: 340, height: 190 }, sending: { width: 340, height: 190 }, thanks: { width: 210, height: 72 } }[stage];

  React.useEffect(() => {
    if (stage !== "thanks") return;
    const timer = setTimeout(() => setStage("closed"), 2000);
    return () => clearTimeout(timer);
  }, [stage]);

  const send = async () => {
    if (!text.trim() || stage !== "open") return;
    setStage("sending");
    await onSend(text.trim());
    setText("");
    setStage("thanks");
  };

  return (
    <motion.div
      data-slot="feedback-morph"
      initial={false}
      animate={{ ...size, borderRadius: stage === "closed" ? 20 : 24 }}
      transition={spring}
      onKeyDown={(e) => e.key === "Escape" && setStage("closed")}
      className={cn("relative max-w-full overflow-hidden bg-bg text-left text-sm text-fg shadow-[var(--shadow-tactile-raised)]", className)}
    >
      <AnimatePresence initial={false}>
        {stage === "closed" ? (
          <motion.button
            key="closed"
            type="button"
            onClick={() => setStage("open")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0 cursor-pointer rounded-[inherit] border-0 bg-transparent font-medium outline-none focus-visible:bg-accent focus-visible:shadow-none"
          >
            {label}
          </motion.button>
        ) : stage === "thanks" ? (
          <motion.div key="thanks" role="status" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={spring} className="absolute inset-0 flex items-center justify-center gap-3 font-medium">
            <Mark state="done" />
            Thank you, really
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.1 } }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
            className="flex size-full flex-col p-2.5"
          >
            <textarea
              autoFocus
              value={text}
              disabled={stage === "sending"}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && void send()}
              aria-label={label}
              placeholder={placeholder}
              className="min-h-0 flex-1 resize-none rounded-2xl border-0 bg-accent p-3.5 text-base outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-sm"
            />
            <span className="flex justify-end gap-1 pt-2.5">
              <Btn tone="quiet" onClick={() => setStage("closed")}>Not now</Btn>
              <Btn type="submit" tone="solid" disabled={!text.trim() || stage === "sending"}>{stage === "sending" ? "Sending" : "Send"}</Btn>
            </span>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
