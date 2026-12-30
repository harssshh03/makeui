"use client";

import * as React from "react";
import { motion } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AnnouncementBarProps {
  /** One or more lines. More than one take turns. */
  news: { id: string; text: string; link?: { label: string; href: string } }[];
  /** Runs when it is closed. Remember it, so it stays away. */
  onDismiss?: () => void;
  open?: boolean;
  /** Seconds each line stays. */
  every?: number;
  className?: string;
}

/** Folds away smoothly, so the page under it does not jump. */
export function AnnouncementBar({ news, onDismiss, open = true, every = 5, className }: AnnouncementBarProps) {
  const spring = useSettle();
  const [at, setAt] = React.useState(0);
  const [wait, setWait] = React.useState(false);
  const item = news[at % Math.max(1, news.length)];
  React.useEffect(() => {
    if (wait || !open || news.length < 2) return;
    const timer = setInterval(() => setAt((n) => n + 1), every * 1000);
    return () => clearInterval(timer);
  }, [every, news.length, open, wait]);

  return (
    <motion.div
      role="region"
      aria-label="News"
      data-slot="announcement-bar"
      initial={false}
      animate={{ height: open ? "auto" : 0 }}
      transition={spring}
      inert={!open}
      onPointerEnter={() => setWait(true)}
      onPointerLeave={() => setWait(false)}
      onFocus={() => setWait(true)}
      onBlur={() => setWait(false)}
      className={cn("w-full overflow-hidden bg-[oklch(from_var(--brand)_0.54_c_h)] text-sm text-white", className)}
    >
      <div className="flex min-h-11 items-center gap-2 py-1.5 pr-2 pl-11">
        <div className="flex flex-1 justify-center text-center">
          <Swap id={item?.id ?? ""}>
            <span>
              {item?.text}{" "}
              {item?.link ? (
                <a href={item.link.href} className="rounded font-semibold whitespace-nowrap text-white underline decoration-white/50 underline-offset-3 outline-none hover:decoration-white focus-visible:bg-white/25">
                  {item.link.label}
                </a>
              ) : null}
            </span>
          </Swap>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onDismiss}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-white outline-none transition-colors hover:bg-white/18 focus-visible:bg-white/25"
        >
          <XIcon weight="bold" className="size-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
