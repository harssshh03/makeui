"use client";

import * as React from "react";

import { Btn, Panel } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export type SecretKind = "name" | "email" | "phone" | "card";

export interface PiiRedactionProps {
  /** The text as it was written. */
  text: string;
  /** Called while it is edited. */
  onTextChange: (text: string) => void;
  /** Names to look for. Emails, phone and card numbers are found without help. */
  names?: string[];
  /** Called with the covered text. */
  onSend?: (safe: string) => void;
  className?: string;
}

/** Card numbers have a check digit, so an order number is not taken for one. */
function isCard(digits: string) {
  if (digits.length < 13 || digits.length > 19) return false;
  const sum = [...digits].reverse().reduce((all, d, i) => {
    const n = Number(d) * (i % 2 ? 2 : 1);
    return all + (n > 9 ? n - 9 : n);
  }, 0);
  return sum % 10 === 0;
}

type Part = { text: string; kind?: SecretKind; cover?: string };

/** Cuts a text into plain parts and secrets. The same secret always gets the same cover. */
export function findSecrets(text: string, names: string[] = []): Part[] {
  const sorted = names.filter(Boolean).sort((a, b) => b.length - a.length);
  const escaped = sorted.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const rules = [`(?<email>[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+)`, `(?<number>\\+?\\d[\\d ()-]{7,22}\\d)`, ...(escaped.length ? [`(?<name>(?<![\\p{L}])(?:${escaped.join("|")})(?![\\p{L}]))`] : [])];
  const parts: Part[] = [];
  const covers = new Map<string, string>();
  const counts: Record<string, number> = {};
  let last = 0;
  for (const m of text.matchAll(new RegExp(rules.join("|"), "giu"))) {
    const digits = m[0].replace(/\D/g, "");
    const kind: SecretKind | null = m.groups?.email ? "email" : m.groups?.name ? "name" : isCard(digits) ? "card" : digits.length <= 15 && /^\+|[ ()-]/.test(m[0]) ? "phone" : null;
    if (!kind) continue;
    const same = `${kind}:${kind === "card" || kind === "phone" ? digits : m[0].toLowerCase()}`;
    if (!covers.has(same)) covers.set(same, `${kind} ${(counts[kind] = (counts[kind] ?? 0) + 1)}`);
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ text: m[0], kind, cover: covers.get(same) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** You write on top. Below is exactly what leaves the house. Click a cover to let that one through. */
export function PiiRedaction({ text, onTextChange, names, onSend, className }: PiiRedactionProps) {
  const id = React.useId();
  const [shown, setShown] = React.useState<string[]>([]);
  const parts = React.useMemo(() => findSecrets(text, names), [names, text]);
  const covered = parts.filter((p) => p.cover && !shown.includes(p.cover));
  const safe = parts.map((p) => (p.cover && !shown.includes(p.cover) ? `[${p.cover}]` : p.text)).join("");
  return (
    <Panel data-slot="pii-redaction" className={cn("p-2.5", className)}>
      <label htmlFor={id} className="block px-2.5 pt-1 pb-1.5 text-[13px] text-muted-foreground">
        What you write
      </label>
      <textarea id={id} value={text} rows={4} onChange={(e) => onTextChange(e.target.value)} className="block w-full resize-none rounded-2xl border-0 bg-accent px-3.5 py-3 text-base leading-relaxed text-fg outline-none transition-colors focus-visible:bg-brand/10 sm:text-sm" />
      <p className="m-0 px-2.5 pt-4 pb-1.5 text-[13px] text-muted-foreground">What the model sees</p>
      <p className="m-0 min-h-28 px-2.5 leading-8 break-words whitespace-pre-wrap text-body">
        {parts.map((p, i) => {
          if (!p.cover) return <React.Fragment key={i}>{p.text}</React.Fragment>;
          const open = shown.includes(p.cover);
          return (
            <button
              key={i}
              type="button"
              aria-pressed={!open}
              aria-label={`${p.cover}, ${open ? "visible" : "covered"}`}
              onClick={() => setShown(open ? shown.filter((s) => s !== p.cover) : [...shown, p.cover!])}
              className={cn("mx-px inline cursor-pointer rounded-md border-0 px-1.5 py-0.5 text-[13px] leading-5 font-medium outline-none transition-colors duration-150 focus-visible:bg-brand focus-visible:text-white", open ? "bg-chart-2/16 text-fg" : "bg-fg/10 text-fg hover:bg-fg/16")}
            >
              {open ? p.text : p.cover}
            </button>
          );
        })}
      </p>
      <div className="mt-2 flex items-center justify-between gap-3 pl-2.5">
        <span role="status" className="text-[13px] text-muted-foreground tabular-nums">
          {covered.length ? `${covered.length} covered` : "Nothing covered"}
          {shown.length ? `, ${shown.length} let through` : ""}
        </span>
        <Btn tone="solid" onClick={() => onSend?.(safe)} disabled={!text.trim()}>
          Send it like this
        </Btn>
      </div>
    </Panel>
  );
}
