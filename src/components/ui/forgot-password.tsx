"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeftIcon, EnvelopeSimpleIcon, KeyIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Btn, field, Spin, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ForgotPasswordProps {
  onSend: (email: string) => Promise<void>;
  /** Way back to signing in. */
  back: { label: string; href: string };
  /** Seconds before it can be sent again. */
  wait?: number;
  className?: string;
}

/** Never says whether the address exists, so it cannot be used to look people up. */
export function ForgotPassword({ onSend, back, wait = 30, className }: ForgotPasswordProps) {
  const reduced = useReducedMotion();
  const [email, setEmail] = React.useState("");
  const [bad, setBad] = React.useState(false);
  const [state, setState] = React.useState<"ask" | "busy" | "sent">("ask");
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setBad(true);
    setState("busy");
    await onSend(email);
    setState("sent");
    setLeft(wait);
  };
  const sent = state === "sent";
  return (
    <section data-slot="forgot-password" className={cn("w-full max-w-92 rounded-4xl bg-bg p-7 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      {/* The key goes into the letter, and the letter closes. */}
      <div aria-hidden="true" className="relative h-20 w-24">
        <motion.span initial={false} animate={sent && !reduced ? { y: 30, x: 8, scale: 0.5, opacity: 0, rotate: -40 } : { y: 0, x: 0, scale: 1, opacity: sent ? 0 : 1, rotate: 0 }} transition={{ type: "spring", duration: 0.5, bounce: 0.1 }} className="absolute top-0 left-0 grid size-14 place-items-center rounded-2xl bg-brand/14 text-brand-text">
          <KeyIcon weight="duotone" className="size-7" />
        </motion.span>
        <motion.span initial={false} animate={sent ? { y: 0, scale: 1, opacity: 1 } : { y: 12, scale: 0.8, opacity: 0 }} transition={reduced ? still : { type: "spring", duration: 0.55, bounce: 0.35, delay: sent ? 0.12 : 0 }} className="absolute top-0 left-0 grid size-14 place-items-center rounded-2xl bg-success/14 text-success">
          <EnvelopeSimpleIcon weight="duotone" className="size-7" />
        </motion.span>
      </div>
      <h2 className="m-0 text-2xl font-semibold tracking-[-0.03em]">{sent ? "Look in your mail" : "It happens to all of us"}</h2>
      <p role="status" className="mt-1.5 mb-0 min-h-11 leading-relaxed text-pretty text-muted-foreground">
        {sent ? (
          <>
            If <span className="break-words text-fg">{email}</span> has a notebook, a link is on its way.
          </>
        ) : (
          "Tell us your address and we send you a link for a new password."
        )}
      </p>
      <form noValidate onSubmit={send} className="mt-5">
        {sent ? null : (
          <>
            <label htmlFor="forgot-email" className="mb-2 block text-[13px] font-medium">
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@home.example"
              value={email}
              aria-invalid={bad}
              aria-describedby="forgot-said"
              onChange={(e) => {
                setEmail(e.target.value);
                setBad(false);
              }}
              className={cn(field, "h-11", bad && "bg-destructive/10")}
            />
            <p id="forgot-said" role={bad ? "alert" : undefined} className="m-0 flex h-8 items-center gap-1.5 text-[13px] text-destructive">
              {bad ? (
                <>
                  <WarningCircleIcon weight="fill" className="size-4" /> That does not look like an address.
                </>
              ) : null}
            </p>
          </>
        )}
        <Btn type="submit" tone={sent ? "soft" : "solid"} disabled={state === "busy" || (sent && left > 0)} className={cn("h-11 w-full text-sm tabular-nums", state === "busy" && "disabled:opacity-100")}>
          <Swap id={state}>{state === "busy" ? <Spin /> : sent ? left ? `Send again in ${left} s` : "Send again" : "Send the link"}</Swap>
        </Btn>
      </form>
      <a href={back.href} className="mt-3 flex h-10 items-center justify-center gap-1.5 rounded-xl text-muted-foreground no-underline outline-none transition-colors hover:text-fg focus-visible:bg-brand/12">
        <ArrowLeftIcon weight="bold" className="size-3.5" />
        {back.label}
      </a>
    </section>
  );
}
