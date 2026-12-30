"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, Spin, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface FooterProps {
  logo: React.ReactNode;
  /** Shown huge at the bottom, cut by the edge. */
  name: string;
  columns: { title: string; links: { label: string; href: string }[] }[];
  /** Called with the address. Throw to show that it failed. */
  onJoin: (email: string) => Promise<void>;
  small: React.ReactNode;
  /** The line above the address field. */
  invite?: string;
  className?: string;
}

/** The last thing on the page is the name, big enough to remember. */
export function Footer({ logo, name, columns, onJoin, small, invite = "One letter a month, and nothing else.", className }: FooterProps) {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "busy" | "done" | "bad">("idle");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState("bad");
    setState("busy");
    try {
      await onJoin(email);
      setState("done");
    } catch {
      setState("bad");
    }
  };
  return (
    <footer data-slot="footer" className={cn("@container relative w-full overflow-hidden rounded-4xl bg-bg px-6 pt-10 text-sm text-fg @3xl:px-12 @3xl:pt-14", className)}>
      <div className="grid gap-10 @xl:grid-cols-[1.3fr_1fr] @xl:gap-14">
        <div>
          {logo}
          <form noValidate onSubmit={send} className="mt-6 max-w-88">
            <label htmlFor="footer-email" className="text-body">
              {invite}
            </label>
            <div className="mt-3 flex rounded-2xl bg-accent p-1 transition-colors focus-within:bg-brand/10">
              <input
                id="footer-email"
                type="email"
                autoComplete="email"
                placeholder="you@home.example"
                value={email}
                disabled={state === "done"}
                aria-invalid={state === "bad"}
                aria-describedby="footer-said"
                onChange={(e) => {
                  setEmail(e.target.value);
                  setState("idle");
                }}
                className="min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
              />
              <Btn type="submit" tone="solid" disabled={state === "busy" || state === "done"} className="min-w-20 disabled:opacity-100">
                <Swap id={state === "bad" ? "idle" : state}>{state === "busy" ? <Spin /> : state === "done" ? <CheckIcon weight="bold" className="size-4" /> : "Join"}</Swap>
              </Btn>
            </div>
            <p id="footer-said" role="status" className={cn("mt-2 mb-0 min-h-5 text-[13px]", state === "bad" ? "text-destructive" : "text-muted-foreground")}>
              {state === "bad" ? "That address does not look right." : state === "done" ? "Good. The next one is yours." : ""}
            </p>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-6">
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="m-0 mb-2 text-[13px] font-normal text-muted-foreground">{c.title}</h2>
              <ul className="m-0 list-none p-0">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="-ml-2 inline-block rounded-lg px-2 py-1.5 font-medium text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-brand/12">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="mt-6 text-[13px] text-muted-foreground">{small}</div>
      <p aria-hidden="true" className="m-0 -mb-[0.23em] text-center text-[22cqw] leading-none font-semibold tracking-[-0.06em] text-accent select-none">
        {name}
      </p>
    </footer>
  );
}
