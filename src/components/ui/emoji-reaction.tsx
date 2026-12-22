"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { EmojiPicker } from "frimousse";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SmilePlus } from "lucide-react";

import { cn } from "@/lib/utils";

const BURST_SPRING = { type: "spring", stiffness: 520, damping: 22 } as const;
const EMOJI_FONT =
  '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

export interface ReactionOption {
  emoji: string;
  label: string;
  count: number;
  reacted?: boolean;
}

export interface EmojiReactionProps {
  initialReactions?: ReactionOption[];
  emojibaseUrl?: string;
  className?: string;
}

const DEFAULT_REACTIONS: ReactionOption[] = [
  { emoji: "🔥", label: "Fire", count: 12, reacted: false },
  { emoji: "⚡", label: "Zap", count: 7, reacted: false },
  { emoji: "🙌", label: "Raising hands", count: 4, reacted: true },
];

type BurstParticle = {
  id: string;
  emoji: string;
  dx: number;
  dy: number;
};

export function EmojiReaction({
  initialReactions = DEFAULT_REACTIONS,
  emojibaseUrl = "/emojibase",
  className,
}: EmojiReactionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [reactions, setReactions] =
    React.useState<ReactionOption[]>(initialReactions);
  const [open, setOpen] = React.useState(false);
  const [bursts, setBursts] = React.useState<BurstParticle[]>([]);

  const spawnBurst = (emoji: string) => {
    if (prefersReducedMotion) return;
    const batch: BurstParticle[] = Array.from({ length: 5 }).map((_, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      emoji,
      dx: (i - 2) * 18 + (Math.random() * 8 - 4),
      dy: -28 - Math.random() * 26,
    }));
    setBursts((prev) => [...prev, ...batch]);
    setTimeout(() => {
      setBursts((prev) =>
        prev.filter((p) => !batch.some((b) => b.id === p.id)),
      );
    }, 650);
  };

  const toggleReaction = (emoji: string, label: string) => {
    setReactions((prev) => {
      const existing = prev.find((r) => r.emoji === emoji);
      if (existing) {
        const nextReacted = !existing.reacted;
        if (nextReacted) spawnBurst(emoji);
        return prev.map((r) =>
          r.emoji === emoji
            ? {
                ...r,
                reacted: nextReacted,
                count: Math.max(0, r.count + (nextReacted ? 1 : -1)),
              }
            : r,
        );
      }
      spawnBurst(emoji);
      return [...prev, { emoji, label, count: 1, reacted: true }];
    });
    setOpen(false);
  };

  return (
    <div className={cn("relative inline-flex flex-wrap items-center gap-2", className)}>
      {reactions.map((item) => (
        <motion.button
          key={item.emoji}
          type="button"
          onClick={() => toggleReaction(item.emoji, item.label)}
          aria-pressed={Boolean(item.reacted)}
          aria-label={`${item.label} reaction, ${item.count}`}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          transition={BURST_SPRING}
          data-cuelume-tap=""
          className={cn(
            "relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-xs font-medium transition-colors outline-none select-none",
            "focus-visible:ring-2 focus-visible:ring-ring/35",
            item.reacted
              ? "bg-blue-500/12 text-blue-700 ring-1 ring-blue-500/40 dark:bg-blue-500/20 dark:text-blue-300"
              : "bg-bg text-fg ring-1 ring-line shadow-[var(--shadow-tactile-surface)] hover:bg-surface",
          )}
        >
          <span
            aria-hidden="true"
            className="text-sm leading-none"
            style={{ fontFamily: EMOJI_FONT }}
          >
            {item.emoji}
          </span>
          <span className="font-mono text-[11px] tabular-nums">
            {item.count}
          </span>
        </motion.button>
      ))}

      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          aria-label="Add emoji reaction"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-surface text-body ring-1 ring-line outline-none transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35"
        >
          <SmilePlus className="size-4" aria-hidden="true" />
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Positioner side="top" align="start" sideOffset={8} className="z-50">
            <Popover.Popup
              className="overflow-hidden rounded-xl border border-line bg-bg text-fg shadow-[var(--shadow-tactile-raised)] outline-none"
            >
              <EmojiPicker.Root
                emojibaseUrl={emojibaseUrl}
                onEmojiSelect={({ emoji, label }) => toggleReaction(emoji, label)}
                className="flex h-[340px] w-[min(320px,calc(100vw-2rem))] flex-col bg-bg"
              >
                <div className="flex items-center gap-2 border-b border-dashed border-line px-2.5 py-2">
                  <EmojiPicker.Search
                    placeholder="Search emoji..."
                    className="h-8 flex-1 rounded-md border-0 bg-surface px-2.5 text-xs text-fg placeholder:text-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
                  />
                  <EmojiPicker.SkinToneSelector
                    aria-label="Select skin tone"
                    className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-surface text-sm ring-1 ring-line hover:bg-accent"
                    style={{ fontFamily: EMOJI_FONT }}
                  />
                </div>

                <EmojiPicker.Viewport className="relative flex-1 overflow-y-auto overscroll-contain outline-none">
                  <EmojiPicker.Loading className="absolute inset-0 flex items-center justify-center text-xs text-muted">
                    Loading emoji…
                  </EmojiPicker.Loading>
                  <EmojiPicker.Empty className="absolute inset-0 flex items-center justify-center text-xs text-muted">
                    No emoji found.
                  </EmojiPicker.Empty>
                  <EmojiPicker.List
                    className="select-none pb-1.5"
                    components={{
                      CategoryHeader: ({ category, ...props }) => (
                        <div
                          className="sticky top-0 z-10 bg-bg/95 px-3 pt-2.5 pb-1 font-mono text-[10px] font-medium tracking-wider text-muted uppercase backdrop-blur-xs"
                          {...props}
                        >
                          {category.label}
                        </div>
                      ),
                      Row: ({ children, ...props }) => (
                        <div className="scroll-my-1.5 px-1.5" {...props}>
                          {children}
                        </div>
                      ),
                      Emoji: ({ emoji, ...props }) => (
                        <button
                          type="button"
                          className="flex size-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-lg outline-none transition-colors data-[active]:bg-surface"
                          style={{ fontFamily: EMOJI_FONT }}
                          {...props}
                        >
                          {emoji.emoji}
                        </button>
                      ),
                    }}
                  />
                </EmojiPicker.Viewport>
              </EmojiPicker.Root>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      <AnimatePresence>
        {bursts.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden="true"
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.7 }}
            animate={{ opacity: 0, x: p.dx, y: p.dy, scale: 1.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: "easeOut" }}
            style={{ fontFamily: EMOJI_FONT }}
            className="pointer-events-none absolute top-0 left-6 text-sm"
          >
            {p.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
