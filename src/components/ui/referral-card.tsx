"use client";

import { motion, useReducedMotion } from "motion/react";
import { CheckIcon, CopySimpleIcon, PlusIcon } from "@phosphor-icons/react";

import { Face, Panel, pop, Swap, useCopy } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ReferralCardProps {
  link: string;
  /** Such as “A free month”. */
  reward: string;
  /** How many friends have to join for it. */
  goal: number;
  friends: { name: string; joined: boolean }[];
  className?: string;
}

/** Your link, and a row of seats that fill up with the friends who came. */
export function ReferralCard({ link, reward, goal, friends, className }: ReferralCardProps) {
  const reduced = useReducedMotion();
  const { copied, copy } = useCopy();
  const here = friends.filter((f) => f.joined);
  const waiting = friends.filter((f) => !f.joined);
  const left = Math.max(0, goal - here.length);
  return (
    <Panel data-slot="referral-card" className={cn("max-w-sm p-6", className)}>
      <h3 className="m-0 text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">{left ? `${reward} when ${left} more ${left === 1 ? "friend joins" : "friends join"}` : `${reward} is yours`}</h3>
      <div role="img" aria-label={`${here.length} of ${goal} friends joined`} className="mt-6 flex gap-2">
        {Array.from({ length: goal }, (_, i) => {
          const friend = here[i];
          const next = waiting[i - here.length];
          return (
            <span key={i} className="min-w-0 flex-1 text-center">
              <span className="relative mx-auto grid aspect-square w-full max-w-14 place-items-center rounded-full bg-accent text-muted-foreground">
                {friend ? (
                  <motion.span initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...pop, delay: i * 0.06 }} className="absolute inset-0">
                    <Face name={friend.name} className="size-full text-sm" />
                  </motion.span>
                ) : next ? (
                  <Face name={next.name} className="size-full text-sm opacity-40" />
                ) : (
                  <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
                )}
              </span>
              <span className="mt-1.5 block truncate text-xs text-muted-foreground">{friend ? friend.name.split(" ")[0] : next ? "Invited" : ""}</span>
            </span>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => void copy(link)}
        className={cn("mt-6 flex h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border-0 px-4 text-left text-sm text-fg outline-none transition-[background-color,scale] duration-200 active:scale-[0.98] focus-visible:shadow-[var(--focus-ring)]", copied ? "bg-success/14" : "bg-accent hover:bg-line-strong")}
      >
        <span className="min-w-0 flex-1 truncate">{link.replace(/^https?:\/\//, "")}</span>
        <span role="status" className={cn("text-[13px] font-medium", copied ? "text-success" : "text-body")}>
          <Swap id={copied ? "yes" : "no"}>
            {copied ? (
              <>
                <CheckIcon weight="bold" className="size-3.5" /> Copied
              </>
            ) : (
              <>
                <CopySimpleIcon weight="bold" className="size-3.5" /> Copy
              </>
            )}
          </Swap>
        </span>
      </button>
    </Panel>
  );
}
