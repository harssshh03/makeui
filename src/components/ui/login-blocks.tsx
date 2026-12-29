"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeftIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Btn, field, Mark, Spin, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface LoginBlocksProps {
  logo: React.ReactNode;
  title: string;
  /** Sends the code. Throw to say the address is unknown. */
  onEmail: (email: string) => Promise<void>;
  /** Checks it. Return false when it is wrong. */
  onCode: (code: string) => Promise<boolean>;
  /** Numbers in the code. */
  length?: number;
  className?: string;
}

/** The card slides on to the code and keeps the address, so you can go back and fix it. */
export function LoginBlocks({ logo, title, onEmail, onCode, length = 6, className }: LoginBlocksProps) {
  const reduced = useReducedMotion();
  const spring = useSettle();
  const [step, setStep] = React.useState<"email" | "code" | "in">("email");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [wrong, setWrong] = React.useState("");
  const [shake, setShake] = React.useState(0);

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setWrong("That address is missing something.");
    setBusy(true);
    try {
      await onEmail(email);
      setStep("code");
    } catch {
      setWrong("We do not know this address.");
    }
    setBusy(false);
  };
  const type = async (raw: string) => {
    const next = raw.replace(/\D/g, "").slice(0, length);
    setCode(next);
    setWrong("");
    if (next.length < length) return;
    setBusy(true);
    const fine = await onCode(next);
    setBusy(false);
    if (fine) return setStep("in");
    setWrong("Not the right code. Try again.");
    setShake((n) => n + 1);
    setCode("");
  };

  const say = wrong ? (
    <p role="alert" className="m-0 flex items-center gap-1.5 text-[13px] text-destructive">
      <WarningCircleIcon weight="fill" className="size-4" />
      {wrong}
    </p>
  ) : null;

  return (
    <section data-slot="login-blocks" className={cn("w-full max-w-92 overflow-hidden rounded-4xl bg-bg text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <AnimatePresence mode="popLayout" initial={false} custom={step}>
        <motion.div
          key={step}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: step === "email" ? -40 : 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: step === "email" ? -40 : 40, transition: { duration: 0.12 } }}
          transition={spring}
          className="flex min-h-88 w-full flex-col p-7"
        >
          {step === "email" ? (
            <form noValidate onSubmit={sendEmail} className="flex flex-1 flex-col">
              {logo}
              <h2 className="mt-5 mb-0 text-2xl font-semibold tracking-[-0.03em]">{title}</h2>
              <p className="mt-1.5 mb-6 text-muted-foreground">No password. We mail you a code.</p>
              <label htmlFor="login-email" className="mb-2 text-[13px] font-medium">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={Boolean(wrong)}
                placeholder="you@home.example"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setWrong("");
                }}
                className={cn(field, "h-11", wrong && "bg-destructive/10")}
              />
              <div className="flex h-8 items-center">{say}</div>
              <Btn type="submit" tone="solid" disabled={busy} className="mt-auto h-11 w-full text-sm disabled:opacity-100">
                <Swap id={busy ? "busy" : "go"}>{busy ? <Spin /> : "Send me a code"}</Swap>
              </Btn>
            </form>
          ) : step === "code" ? (
            <div className="flex flex-1 flex-col">
              <Btn
                size="icon"
                aria-label="Back to the address"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setWrong("");
                }}
              >
                <ArrowLeftIcon weight="bold" className="size-4" />
              </Btn>
              <h2 className="mt-5 mb-0 text-2xl font-semibold tracking-[-0.03em]">Look in your mail</h2>
              <p className="mt-1.5 mb-6 truncate text-muted-foreground">
                We wrote to <span className="text-fg">{email}</span>
              </p>
              <motion.div key={shake} animate={shake && !reduced ? { x: [0, -7, 6, -4, 2, 0] } : undefined} transition={{ duration: 0.35 }} className="relative">
                <input
                  autoFocus
                  aria-label={`Code with ${length} numbers`}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  disabled={busy}
                  onChange={(e) => void type(e.target.value)}
                  className="peer absolute inset-0 z-10 size-full cursor-text border-0 bg-transparent text-transparent caret-transparent opacity-0 outline-none"
                />
                <div aria-hidden="true" className="group flex gap-1.5">
                  {Array.from({ length }, (_, i) => (
                    <span key={i} className={cn("grid h-13 flex-1 place-items-center rounded-xl text-xl font-semibold tabular-nums transition-colors duration-150", i === code.length && !busy ? "bg-brand/14" : wrong ? "bg-destructive/10" : "bg-accent")}>
                      {code[i] ? (
                        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
                          {code[i]}
                        </motion.span>
                      ) : null}
                    </span>
                  ))}
                </div>
              </motion.div>
              <div className="flex h-9 items-center gap-2 text-[13px] text-muted-foreground">
                {busy ? (
                  <>
                    <Spin /> Checking
                  </>
                ) : (
                  say
                )}
              </div>
            </div>
          ) : (
            <div role="status" className="flex flex-1 flex-col items-center justify-center text-center">
              <Mark state="done" className="size-12" />
              <h2 className="mt-5 mb-0 text-2xl font-semibold tracking-[-0.03em]">You are in</h2>
              <p className="mt-1.5 mb-0 text-muted-foreground">Your notebook is where you left it.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
