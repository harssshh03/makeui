"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckIcon, ContactlessPaymentIcon } from "@phosphor-icons/react";

import { Btn, Spin, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface WalletCard {
  id: string;
  bank: string;
  /** The last four digits. */
  last: string;
  kind: string;
  /** Background of the card. Any CSS. */
  color: string;
}

export interface WalletStackProps {
  cards: WalletCard[];
  /** Such as “$42.10”. */
  amount: string;
  /** Resolves when the money has gone through. */
  onPay: (id: string) => Promise<void>;
  className?: string;
}

const PEEK = 46;
const CARD = 176;

/** Press a card and it slides out over the others, ready to pay. Press it again to put it back. */
export function WalletStack({ cards, amount, onPay, className }: WalletStackProps) {
  const reduced = useReducedMotion();
  const [out, setOut] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"rest" | "busy" | "paid">("rest");
  const spring = reduced ? still : ({ type: "spring", duration: 0.5, bounce: 0.18 } as const);
  const rest = cards.filter((c) => c.id !== out);
  const pay = async () => {
    if (!out || state !== "rest") return;
    setState("busy");
    await onPay(out);
    setState("paid");
  };
  return (
    <div data-slot="wallet-stack" className={cn("relative w-full max-w-80 text-sm text-fg", className)} style={{ height: CARD + PEEK * (cards.length - 1) + 84 }}>
      {cards.map((c, i) => {
        const on = c.id === out;
        const k = rest.indexOf(c);
        const y = out === null ? i * PEEK : on ? 0 : CARD + 84 + k * 14;
        return (
          <motion.button
            key={c.id}
            type="button"
            aria-pressed={on}
            aria-label={`${c.bank}, ${c.kind}, ends in ${c.last}`}
            initial={false}
            animate={{ y, scale: out !== null && !on ? 0.94 + k * 0.02 : 1 }}
            whileHover={out === null && !reduced ? { y: y - 10 } : undefined}
            transition={spring}
            onClick={() => {
              if (state === "busy") return;
              setState("rest");
              setOut(on ? null : c.id);
            }}
            style={{ background: c.color, height: CARD, zIndex: on ? cards.length : i }}
            className="absolute inset-x-0 top-0 flex cursor-pointer flex-col justify-between rounded-[22px] border-0 p-5 text-left text-white shadow-[0_-6px_18px_-10px_rgb(0_0_0/.35)] outline-none focus-visible:brightness-112"
          >
            <span className="flex w-full items-center justify-between">
              <span className="text-[15px] font-semibold tracking-[-0.015em]">{c.bank}</span>
              <span className="text-[13px] text-white/85">{c.kind}</span>
            </span>
            <span className="flex w-full items-end justify-between text-[15px] tabular-nums">
              <span>•••• {c.last}</span>
              <ContactlessPaymentIcon weight="bold" aria-hidden="true" className="size-6" />
            </span>
          </motion.button>
        );
      })}
      <motion.div initial={false} animate={{ opacity: out ? 1 : 0, y: out ? CARD + 16 : CARD }} transition={spring} inert={!out} className="absolute inset-x-0 top-0">
        <Btn tone="solid" onClick={pay} disabled={state === "busy"} className={cn("h-12 w-full rounded-2xl text-[15px] disabled:opacity-100", state === "paid" && "bg-[#1a7f4b] text-white hover:bg-[#1a7f4b]")}>
          <Swap id={state}>
            {state === "busy" ? (
              <Spin />
            ) : state === "paid" ? (
              <>
                <CheckIcon weight="bold" className="size-4" /> Paid
              </>
            ) : (
              `Pay ${amount}`
            )}
          </Swap>
        </Btn>
      </motion.div>
    </div>
  );
}
