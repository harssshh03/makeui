"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface CardStackProps {
  items: { id: string; content: React.ReactNode }[];
  /** Called with the card that is on top now. */
  onTop?: (id: string) => void;
  className?: string;
}

/** Throw the top card in any direction. It flies off and slips in again at the back. */
export function CardStack({ items, onTop, className }: CardStackProps) {
  const reduced = useReducedMotion();
  const [order, setOrder] = React.useState(() => items.map((i) => i.id));
  const [gone, setGone] = React.useState<{ id: string; x: number; y: number } | null>(null);
  const toss = (x: number, y: number) => {
    if (gone || order.length < 2) return;
    const id = order[0]!;
    setGone({ id, x, y });
    setTimeout(
      () => {
        setOrder((o) => [...o.slice(1), o[0]!]);
        setGone(null);
        onTop?.(order[1]!);
      },
      reduced ? 0 : 190,
    );
  };
  return (
    <div
      data-slot="card-stack"
      role="group"
      tabIndex={0}
      aria-roledescription="Pile of cards"
      aria-label={`${items.length} cards. Arrow keys throw the top one.`}
      onKeyDown={(e) => {
        const way = { ArrowRight: [320, -20], ArrowLeft: [-320, -20], ArrowUp: [0, -320], ArrowDown: [0, 320] }[e.key];
        if (!way) return;
        e.preventDefault();
        toss(way[0]!, way[1]!);
      }}
      className={cn("group relative aspect-[4/5] w-64 outline-none", className)}
    >
      {order.map((id, i) => {
        const item = items.find((x) => x.id === id);
        const flying = gone?.id === id;
        // While one flies, everything below already moves up.
        const k = gone && !flying ? i - 1 : i;
        const top = i === 0;
        const lean = [0, 4, -5, 3][Math.min(k, 3)]!;
        return (
          <motion.div
            key={id}
            aria-hidden={!top}
            drag={top && !gone && !reduced}
            dragSnapToOrigin
            dragElastic={0.9}
            dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
            onDragEnd={(_, info) => {
              const far = Math.hypot(info.offset.x, info.offset.y);
              const fast = Math.hypot(info.velocity.x, info.velocity.y);
              if (far > 96 || fast > 520) {
                const scale = 380 / Math.max(1, far);
                toss(info.offset.x * scale, info.offset.y * scale);
              }
            }}
            onClick={() => reduced && toss(1, 0)}
            whileTap={top && !reduced ? { scale: 1.02, cursor: "grabbing" } : undefined}
            initial={false}
            animate={flying ? { x: gone.x, y: gone.y, rotate: gone.x / 18, scale: 1, opacity: 0.9 } : { x: 0, y: k * 9, rotate: lean, scale: 1 - k * 0.045, opacity: k > 3 ? 0 : 1 }}
            transition={flying ? { duration: 0.19, ease: "easeOut" } : { type: "spring", duration: 0.5, bounce: 0.22 }}
            style={{ zIndex: items.length - i }}
            className={cn("absolute inset-0 overflow-hidden rounded-[28px] bg-bg shadow-[var(--shadow-tactile-raised)] select-none", top && "cursor-grab touch-none group-focus-visible:brightness-106")}
          >
            {item?.content}
          </motion.div>
        );
      })}
    </div>
  );
}
