"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";
import { CaretDownIcon, CheckIcon, LinkSimpleIcon } from "@phosphor-icons/react";

import { Btn, Face, Panel, PanelHead, popup, Swap, Toggle, useCopy, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export type AccessLevel = "look" | "comment" | "edit";

export interface AccessPerson {
  name: string;
  email: string;
  level: AccessLevel | "owner";
}

export interface ShareAccessProps {
  title: string;
  people: AccessPerson[];
  onChange: (people: AccessPerson[]) => void;
  /** Whether anybody with the link can look. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  link: string;
  className?: string;
}

const LEVELS = [
  { value: "look", label: "Can look" },
  { value: "comment", label: "Can comment" },
  { value: "edit", label: "Can change" },
] as const;

function Level({ name, value, onPick, onRemove }: { name: string; value: AccessLevel; onPick: (v: AccessLevel) => void; onRemove: () => void }) {
  const item = "flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2.5 outline-none data-[highlighted]:bg-accent";
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger aria-label={`${name}: ${LEVELS.find((l) => l.value === value)?.label}`} className="flex h-8 cursor-pointer items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-[13px] text-body outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:bg-brand/12 data-[popup-open]:bg-accent">
        <Swap id={value}>{LEVELS.find((l) => l.value === value)?.label}</Swap>
        <CaretDownIcon weight="bold" aria-hidden="true" className="size-3" />
      </BaseMenu.Trigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner align="end" sideOffset={6} className="z-50">
          <BaseMenu.Popup className={cn(popup, "w-44")}>
            {LEVELS.map((l) => (
              <BaseMenu.Item key={l.value} onClick={() => onPick(l.value)} className={item}>
                <span className="flex-1">{l.label}</span>
                {l.value === value ? <CheckIcon weight="bold" className="size-3.5 text-brand" /> : null}
              </BaseMenu.Item>
            ))}
            <BaseMenu.Item onClick={onRemove} className={cn(item, "mt-1 text-destructive data-[highlighted]:bg-destructive/10")}>
              Take away
            </BaseMenu.Item>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/** Who can open this and what they may do. New people come in on top, so you see that it worked. */
export function ShareAccess({ title, people, onChange, open, onOpenChange, link, className }: ShareAccessProps) {
  const id = React.useId();
  const spring = useSettle();
  const { copied, copy } = useCopy();
  const [text, setText] = React.useState("");
  const [why, setWhy] = React.useState("");
  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const email = text.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setWhy("That does not look like an email address");
    if (people.some((p) => p.email === email)) return setWhy("Already on the list");
    const name = email.split("@")[0]!.split(/[._-]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    const owners = people.filter((p) => p.level === "owner");
    onChange([...owners, { name, email, level: "look" }, ...people.filter((p) => p.level !== "owner")]);
    setText("");
  };
  return (
    <Panel data-slot="share-access" className={className}>
      <PanelHead title={`Share “${title}”`}>
        <Btn onClick={() => void copy(link)}>
          <Swap id={copied ? "yes" : "no"}>
            {copied ? <CheckIcon weight="bold" className="size-3.5" /> : <LinkSimpleIcon weight="bold" className="size-3.5" />}
            {copied ? "Copied" : "Copy link"}
          </Swap>
        </Btn>
      </PanelHead>
      <form onSubmit={invite} className="mt-4">
        <div className={cn("flex items-center rounded-xl p-1 transition-colors", why ? "bg-destructive/10" : "bg-accent focus-within:bg-brand/10")}>
          <input
            type="text"
            inputMode="email"
            value={text}
            autoComplete="off"
            aria-label="Email to invite"
            aria-invalid={Boolean(why)}
            aria-describedby={`${id}-why`}
            placeholder="name@home.example"
            onChange={(e) => {
              setText(e.target.value);
              setWhy("");
            }}
            className="h-9 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
          />
          <Btn type="submit" tone="solid" disabled={!text.trim()}>
            Invite
          </Btn>
        </div>
        <p id={`${id}-why`} role="alert" className="m-0 min-h-3 pl-3 text-[13px] leading-6 text-destructive">
          {why}
        </p>
      </form>
      <ul className="m-0 list-none p-0">
        <AnimatePresence initial={false} mode="popLayout">
          {people.map((p) => (
            <motion.li key={p.email} layout="position" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={spring} className="flex h-13 items-center gap-3">
              <Face name={p.name} className="size-9" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{p.email}</span>
              </span>
              {p.level === "owner" ? (
                <span className="px-2 text-[13px] text-muted-foreground">Made it</span>
              ) : (
                <Level name={p.name} value={p.level} onPick={(level) => onChange(people.map((x) => (x === p ? { ...x, level } : x)))} onRemove={() => onChange(people.filter((x) => x !== p))} />
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-accent p-3.5">
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Anybody with the link</span>
          <span className="block text-[13px] text-muted-foreground">
            <Swap id={open ? "open" : "shut"}>{open ? "can look, but not change" : "has to be invited first"}</Swap>
          </span>
        </span>
        <Toggle on={open} onChange={onOpenChange} label="Anybody with the link can look" />
      </div>
    </Panel>
  );
}
