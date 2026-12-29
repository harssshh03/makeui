"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, Fold, Mark, Panel, pop, Swap, Toggle, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ConnectorPermission {
  id: string;
  /** What it may do, in plain words. */
  label: string;
  /** It does not work without this one. */
  needed?: boolean;
  /** Changes things, not only reads them. */
  writes?: boolean;
}

export interface ConnectorSetupProps {
  /** Name of the app to connect. */
  name: string;
  /** Its logo. */
  mark: React.ReactNode;
  /** Your own logo. */
  yours: React.ReactNode;
  /** What the person may allow. */
  permissions: ConnectorPermission[];
  /** Signs in. Give back one line that proves it works, or throw with the reason. */
  onConnect: (allowed: string[]) => Promise<string>;
  /** Called by the button at the end. */
  onDone?: () => void;
  className?: string;
}

/** Three moments in one card: choose, sign in, see it work. The two logos meet when it does. */
export function ConnectorSetup({ name, mark, yours, permissions, onConnect, onDone, className }: ConnectorSetupProps) {
  const spring = useSettle();
  const reduced = useReducedMotion();
  const [allowed, setAllowed] = React.useState(permissions.filter((p) => p.needed || !p.writes).map((p) => p.id));
  const [state, setState] = React.useState<"choose" | "busy" | "done" | "failed">("choose");
  const [line, setLine] = React.useState("");
  const connect = async () => {
    setState("busy");
    try {
      setLine(await onConnect(allowed));
      setState("done");
    } catch (e) {
      setLine(e instanceof Error ? e.message : "It did not answer");
      setState("failed");
    }
  };
  const done = state === "done";
  const tile = "grid size-14 place-items-center rounded-[18px] bg-surface [&_svg]:size-7";
  return (
    <Panel data-slot="connector-setup" className={cn("max-w-sm p-6", className)}>
      <div aria-hidden="true" className="flex h-16 items-center justify-center">
        <motion.span animate={{ x: done ? 7 : 0 }} transition={spring} className={cn(tile, "relative z-10")}>
          {yours}
        </motion.span>
        <motion.span animate={{ width: done ? 0 : 72, opacity: done ? 0 : 1 }} transition={spring} className="flex items-center justify-center gap-1.5 overflow-hidden">
          {[0, 1, 2, 3].map((d) => (
            <motion.span
              key={d}
              animate={state === "busy" && !reduced ? { opacity: [0.25, 1, 0.25], scale: [1, 1.5, 1] } : { opacity: 1, scale: 1 }}
              transition={state === "busy" ? { duration: 1, repeat: Infinity, delay: d * 0.14 } : { duration: 0.2 }}
              className={cn("size-1.5 rounded-full", state === "busy" ? "bg-brand" : state === "failed" ? "bg-destructive" : "bg-line-strong")}
            />
          ))}
        </motion.span>
        <motion.span animate={{ x: done ? -7 : 0 }} transition={spring} className={cn(tile, "relative")}>
          {mark}
          {done ? (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : { ...pop, delay: 0.15 }} className="absolute -right-1.5 -bottom-1.5">
              <Mark state="done" className="size-6" />
            </motion.span>
          ) : null}
        </motion.span>
      </div>
      <div role="status" className="mt-4 text-center">
        <h3 className="m-0 text-lg font-semibold tracking-[-0.02em]">
          <Swap id={state}>{done ? `${name} is connected` : state === "busy" ? `Waiting for ${name}` : state === "failed" ? "That did not work" : `Connect ${name}`}</Swap>
        </h3>
        <p className={cn("m-0 mt-1 min-h-5 text-[13px]", state === "failed" ? "text-destructive" : "text-muted-foreground")}>{done || state === "failed" ? line : "You can change this later"}</p>
      </div>
      <Fold open={!done}>
        <ul className="m-0 mt-4 list-none p-0">
          {permissions.map((p) => {
            const on = allowed.includes(p.id);
            return (
              <li key={p.id} className="flex min-h-12 items-center gap-3">
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block">{p.label}</span>
                  {p.needed || p.writes ? <span className="block text-[13px] text-muted-foreground">{p.needed ? "Needed" : "Can change things"}</span> : null}
                </span>
                {p.needed ? (
                  <CheckIcon weight="bold" aria-label="Always on" className="mr-2.5 size-4 text-muted-foreground" />
                ) : (
                  <Toggle on={on} label={p.label} onChange={(next) => state !== "busy" && setAllowed(next ? [...allowed, p.id] : allowed.filter((x) => x !== p.id))} />
                )}
              </li>
            );
          })}
        </ul>
      </Fold>
      <Btn tone={done ? "soft" : "solid"} disabled={state === "busy"} onClick={done ? onDone : connect} className="mt-5 h-11 w-full">
        <Swap id={state}>{done ? "Good" : state === "busy" ? "Finish in the other window" : state === "failed" ? "Try again" : `Sign in to ${name}`}</Swap>
      </Btn>
    </Panel>
  );
}
