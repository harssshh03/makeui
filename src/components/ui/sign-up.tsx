"use client";

import * as React from "react";
import { CheckCircleIcon, CheckIcon, CircleIcon, EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";

import { Btn, field, Mark, Spin, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface SignUpProps {
  title: string;
  /** What you get, a line each. */
  gets: string[];
  image: { src: string; alt: string };
  onSignUp: (account: { name: string; email: string; password: string }) => Promise<void>;
  /** Under the button, such as a link to sign in. */
  foot?: React.ReactNode;
  className?: string;
}

const RULES = [
  { say: "8 letters or more", test: (p: string) => p.length >= 8 },
  { say: "a number", test: (p: string) => /\d/.test(p) },
];

/** The rules for the password are there from the start and tick themselves off. */
export function SignUp({ title, gets, image, onSignUp, foot, className }: SignUpProps) {
  const id = React.useId();
  const [form, setForm] = React.useState({ name: "", email: "", password: "" });
  const [seen, setSeen] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle");
  const mail = /^\S+@\S+\.\S+$/.test(form.email);
  const [tried, setTried] = React.useState(false);
  const ready = form.name.trim() && mail && RULES.every((r) => r.test(form.password));
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    if (!ready) {
      const first = !form.name.trim() ? "name" : !mail ? "email" : "password";
      e.currentTarget.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    setState("busy");
    await onSignUp(form);
    setState("done");
  };
  const input = (key: "name" | "email" | "password", more: React.ComponentProps<"input">) => (
    <input id={`${id}-${key}`} name={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...more} className={cn(field, "h-11", more.className)} />
  );
  const label = "mb-2 block text-[13px] font-medium";
  return (
    <section data-slot="sign-up" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <div className="grid gap-3 @xl:grid-cols-[1.15fr_1fr]">
        <div className="relative flex min-h-56 flex-col justify-end overflow-hidden rounded-[22px] p-6 text-white @3xl:p-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/.7),rgb(0_0_0/.15)_70%)]" />
          <ul className="relative m-0 flex list-none flex-col gap-2 p-0 text-[15px]">
            {gets.map((g) => (
              <li key={g} className="flex gap-2.5 leading-snug">
                <CheckIcon weight="bold" className="mt-0.5 size-4 shrink-0" />
                {g}
              </li>
            ))}
          </ul>
        </div>
        <form noValidate onSubmit={send} className="flex min-h-[29rem] flex-col p-5 @3xl:p-8">
          {state === "done" ? (
            <div role="status" className="m-auto flex flex-col items-center text-center">
              <Mark state="done" className="size-12" />
              <h2 className="mt-5 mb-0 text-2xl font-semibold tracking-[-0.03em]">Welcome, {form.name.split(" ")[0]}</h2>
              <p className="mt-1.5 mb-0 text-muted-foreground">Your first notebook is open.</p>
            </div>
          ) : (
            <>
              <h2 className="mt-0 mb-6 text-2xl font-semibold tracking-[-0.03em]">{title}</h2>
              <label htmlFor={`${id}-name`} className={label}>
                Name
              </label>
              {input("name", { autoComplete: "name", "aria-invalid": tried && !form.name.trim(), className: tried && !form.name.trim() ? "bg-destructive/10" : "" })}
              <label htmlFor={`${id}-email`} className={cn(label, "mt-4")}>
                Email
              </label>
              {input("email", { type: "email", autoComplete: "email", placeholder: "you@home.example", "aria-invalid": tried && !mail, className: tried && !mail ? "bg-destructive/10" : "" })}
              <label htmlFor={`${id}-password`} className={cn(label, "mt-4")}>
                Password
              </label>
              <div className="relative">
                {input("password", { type: seen ? "text" : "password", autoComplete: "new-password", "aria-describedby": `${id}-rules`, className: "pr-11" })}
                <Btn size="icon" tone="quiet" aria-label={seen ? "Hide password" : "Show password"} aria-pressed={seen} onClick={() => setSeen(!seen)} className="absolute top-1.5 right-1.5">
                  <Swap id={seen ? "on" : "off"}>{seen ? <EyeSlashIcon className="size-4.5" /> : <EyeIcon className="size-4.5" />}</Swap>
                </Btn>
              </div>
              <ul id={`${id}-rules`} className="m-0 mt-2.5 mb-6 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[13px]">
                {RULES.map((r) => {
                  const fine = r.test(form.password);
                  return (
                    <li key={r.say} className={cn("flex items-center gap-1.5 transition-colors", fine ? "text-success" : tried ? "text-destructive" : "text-muted-foreground")}>
                      <Swap id={fine ? "yes" : "no"}>{fine ? <CheckCircleIcon weight="fill" className="size-4" /> : <CircleIcon weight="bold" className="size-4 opacity-40" />}</Swap>
                      {r.say}
                    </li>
                  );
                })}
              </ul>
              <Btn type="submit" tone="solid" disabled={state === "busy"} className="mt-auto h-11 w-full text-sm disabled:opacity-100">
                <Swap id={state}>{state === "busy" ? <Spin /> : "Make my notebook"}</Swap>
              </Btn>
              {foot ? <p className="mt-4 mb-0 text-center text-[13px] text-muted-foreground">{foot}</p> : null}
            </>
          )}
        </form>
      </div>
    </section>
  );
}
