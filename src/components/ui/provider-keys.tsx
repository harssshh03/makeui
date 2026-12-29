"use client";

import * as React from "react";
import { TrashIcon } from "@phosphor-icons/react";

import { Btn, Fold, Panel, PanelHead, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface KeyProvider {
  id: string;
  name: string;
  /** Its logo. Falls back to the first letter. */
  mark?: React.ReactNode;
  /** The last four signs of the saved key. Leave it out when there is none. */
  end?: string;
  /** "Used 2 minutes ago". */
  note?: string;
}

export interface ProviderKeysProps {
  providers: KeyProvider[];
  /** Tests and saves a key. Throw with the reason when it is refused. */
  onSave: (id: string, key: string) => Promise<void>;
  /** Called when a key is thrown away. */
  onRemove: (id: string) => void;
  className?: string;
}

/** A key goes in once and never comes out again. Only its last four signs stay visible. */
export function ProviderKeys({ providers, onSave, onRemove, className }: ProviderKeysProps) {
  const [open, setOpen] = React.useState<string | null>(null);
  const [key, setKey] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [why, setWhy] = React.useState("");
  const show = (id: string | null) => {
    setOpen(id);
    setKey("");
    setWhy("");
  };
  const save = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!key.trim() || busy) return;
    setBusy(true);
    try {
      await onSave(id, key.trim());
      show(null);
    } catch (error) {
      setWhy(error instanceof Error ? error.message : "It was refused");
    }
    setBusy(false);
  };
  return (
    <Panel data-slot="provider-keys" className={cn("p-2.5", className)}>
      <PanelHead className="px-2.5 pt-1.5 pb-1" title="Your keys" note="Kept locked, never shown again" />
      <ul className="m-0 list-none p-0">
        {providers.map((p) => {
          const on = open === p.id;
          return (
            <li key={p.id} className={cn("rounded-2xl transition-colors", on && "bg-surface")}>
              <div className="flex h-15 items-center gap-3 px-2.5">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent font-semibold text-body [&_svg]:size-4.5">
                  {p.mark ?? p.name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">
                    <Swap id={p.end ?? "none"}>
                      {p.end ? (
                        <>
                          <span aria-hidden="true" className="tracking-widest">
                            ••••
                          </span>
                          <span className="font-mono text-xs text-body">{p.end}</span>
                          {p.note}
                        </>
                      ) : (
                        "No key yet"
                      )}
                    </Swap>
                  </span>
                </span>
                {p.end && !on ? (
                  <Btn size="icon" tone="quiet" aria-label={`Throw away the key for ${p.name}`} onClick={() => onRemove(p.id)}>
                    <TrashIcon weight="bold" className="size-3.5" />
                  </Btn>
                ) : null}
                <Btn size="sm" tone={on ? "quiet" : "soft"} aria-expanded={on} disabled={busy} onClick={() => show(on ? null : p.id)}>
                  {on ? "Never mind" : p.end ? "Replace" : "Add"}
                </Btn>
              </div>
              <Fold open={on} className="px-2.5 pb-2.5">
                <form onSubmit={(e) => save(e, p.id)}>
                  <div className={cn("flex items-center rounded-xl p-1 transition-colors", why ? "bg-destructive/12" : "bg-accent focus-within:bg-brand/10")}>
                    <input
                      type="password"
                      value={key}
                      autoComplete="off"
                      aria-label={`Key for ${p.name}`}
                      aria-invalid={Boolean(why)}
                      placeholder="Paste it here"
                      onChange={(e) => {
                        setKey(e.target.value);
                        setWhy("");
                      }}
                      className="h-9 min-w-0 flex-1 border-0 bg-transparent px-2.5 font-mono text-base text-fg outline-none placeholder:font-sans placeholder:text-muted-foreground sm:text-[13px]"
                    />
                    <Btn type="submit" tone="solid" disabled={!key.trim() || busy}>
                      <Swap id={busy ? "busy" : "rest"}>{busy ? "Trying it" : "Try and save"}</Swap>
                    </Btn>
                  </div>
                  <Fold open={Boolean(why)}>
                    <p role="alert" className="m-0 pt-1.5 pl-2.5 text-[13px] text-destructive">
                      {why}
                    </p>
                  </Fold>
                </form>
              </Fold>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
