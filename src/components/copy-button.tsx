"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, CopySimpleIcon } from "@phosphor-icons/react";

import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** Copies text. The icon swaps to a check, then back. */
export function CopyButton({
  text,
  label,
  className,
  onCopied,
}: {
  text: string;
  /** What gets copied, for screen readers: "Copy install command". */
  label: string;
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
        "inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted outline-none transition-[background-color,color,scale] hover:bg-accent hover:text-fg active:scale-90 motion-reduce:active:scale-100",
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
          <Icon className={cn("size-4", copied && "text-success")} aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
