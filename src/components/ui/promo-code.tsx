"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { TagIcon, XIcon } from "@phosphor-icons/react";

import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Btn, Fold, Panel, Spin, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PromoCodeProps {
  lines: { label: string; amount: number }[];
  /** Returns the share that comes off, such as 0.2, or null when the code is not known. */
  onCheck: (code: string) => Promise<number | null>;
  currency?: string;
  className?: string;
}

/** A good code opens a new line in the sum and the total rolls down. A wrong one says why. */
export function PromoCode({ lines, onCheck, currency = "USD", className }: PromoCodeProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [code, setCode] = React.useState("");
  const [state, setState] = React.useState<"idle" | "busy" | "wrong">("idle");
  const [off, setOff] = React.useState<{ code: string; share: number } | null>(null);
  const [tries, setTries] = React.useState(0);
  const money = { style: "currency", currency } as const;
  const say = (n: number) => n.toLocaleString("en-US", money);
  const sum = lines.reduce((a, l) => a + l.amount, 0);
  const less = off ? sum * off.share : 0;
  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = code.trim().toUpperCase();
    if (!text || state === "busy") return;
    setState("busy");
    const share = await onCheck(text);
    if (share === null) {
      setState("wrong");
      setTries((n) => n + 1);
    } else {
      setState("idle");
      setOff({ code: text, share });
      setCode("");
    }
  };
  return (
    <Panel data-slot="promo-code" className={cn("max-w-sm", className)}>
      <dl className="m-0 flex flex-col gap-2.5">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-4">
            <dt className="text-body">{l.label}</dt>
            <dd className="m-0 tabular-nums">{say(l.amount)}</dd>
          </div>
        ))}
      </dl>
      <Fold open={Boolean(off)} className="flex items-center justify-between gap-4 pt-2.5">
        <span className="flex items-center gap-1 text-success">
          <TagIcon weight="fill" aria-hidden="true" className="size-4" />
          {off?.code ?? ""}
          <Btn size="icon" tone="quiet" aria-label={`Take ${off?.code ?? "the code"} off`} onClick={() => setOff(null)} className="size-6">
            <XIcon weight="bold" className="size-3" />
          </Btn>
        </span>
        <span className="text-success tabular-nums">−{say(less)}</span>
      </Fold>
      <Fold open={!off}>
        <form onSubmit={check} className="pt-5">
          <motion.div key={tries} animate={tries && !reduced ? { x: [0, -6, 5, -3, 2, 0] } : undefined} transition={{ duration: 0.32 }} className={cn("flex items-center rounded-xl p-1 transition-colors duration-150", state === "wrong" ? "bg-destructive/10" : "bg-accent focus-within:bg-brand/10")}>
            <input
              value={code}
              autoComplete="off"
              spellCheck={false}
              aria-label="Code"
              aria-invalid={state === "wrong"}
              aria-describedby={`${id}-why`}
              placeholder="Got a code?"
              onChange={(e) => {
                setCode(e.target.value);
                setState("idle");
              }}
              className="h-9 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg uppercase outline-none placeholder:normal-case placeholder:text-muted-foreground sm:text-sm"
            />
            <Btn type="submit" disabled={!code.trim()} className="w-18 bg-bg hover:bg-bg/70">
              <Swap id={state === "busy" ? "busy" : "go"}>{state === "busy" ? <Spin /> : "Use it"}</Swap>
            </Btn>
          </motion.div>
          <p id={`${id}-why`} role="alert" className="m-0 h-5 pt-1.5 pl-3 text-[13px] text-destructive">
            {state === "wrong" ? "We do not know that code. Is it spelled right?" : ""}
          </p>
        </form>
      </Fold>
      <div className="mt-5 flex items-end justify-between">
        <span className="text-body">Total</span>
        <AnimatedCounter value={sum - less} format={money} className="text-3xl font-semibold tracking-[-0.035em]" />
      </div>
    </Panel>
  );
}
