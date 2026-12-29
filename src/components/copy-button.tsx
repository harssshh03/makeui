"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, CopySimpleIcon } from "@phosphor-icons/react";

import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** Copies text. The icon swaps to a check, then back. With a `word` it is a button you can read. */
export function CopyButton({
  text,
  label,
  word,
  className,
  onCopied,
}: {
  text: string;
  /** What gets copied, for screen readers: "Copy install command". */
  label: string;
  /** Shown beside the icon: "Copy". */
  word?: string;
  className?: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        onCopied?.();
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1600);
      },
      () => toast.error("Could not copy", { description: "Select the text and copy it by hand." }),
    );

  const Icon = copied ? CheckIcon : CopySimpleIcon;
  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "shrink-0 cursor-pointer border-0 bg-transparent text-muted outline-none transition-[background-color,color,scale] hover:bg-accent hover:text-fg motion-reduce:active:scale-100",
        word ? "inline-flex h-9 items-center gap-2 rounded-full pr-4 pl-3 font-sans text-[13px] font-medium active:scale-95" : "inline-grid size-8 place-items-center rounded-lg active:scale-90",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? "done" : "copy"}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 520, damping: 30 }}
        >
          <Icon className={cn("size-4", copied && !word && "text-success")} aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
      {word ? <span>{copied ? "Copied" : word}</span> : null}
    </button>
  );
}
