"use client";



/*
 * Colours code without a big library: strings, words, numbers, notes and names.
 * Shared by the pieces that show a few lines of code.
 */

export type Ink = "word" | "text" | "number" | "note" | "name" | "plain";

export interface Bit {
  text: string;
  ink: Ink;
}

const RULE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|# [^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|var|function|return|if|else|for|of|in|while|new|await|async|type|interface|class|extends|true|false|null|undefined|def|with|as|SELECT|FROM|WHERE|GROUP|ORDER|BY|LIMIT|AND|JOIN|ON|DESC|AS)\b|\b(\d[\d_.]*)\b|([A-Za-z_$][\w$]*)(?=\()/g;
const INKS: Ink[] = ["note", "text", "word", "number", "name"];

export const INK: Record<Ink, string> = {
  word: "text-brand-text",
  text: "text-success",
  number: "text-[#a94a0c] dark:text-[#ffb48f]",
  note: "text-muted-foreground",
  name: "text-[#1a6696] dark:text-[#93cdf4]",
  plain: "",
};

/** Splits code into lines, and every line into coloured bits. */
export function tint(code: string): Bit[][] {
  const lines: Bit[][] = [[]];
  const add = (text: string, ink: Ink) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines.at(-1)!.push({ text: part, ink });
    });
  let last = 0;
  for (const hit of code.matchAll(RULE)) {
    add(code.slice(last, hit.index), "plain");
    add(hit[0], INKS[hit.slice(1).findIndex((g) => g !== undefined)] ?? "plain");
    last = hit.index + hit[0].length;
  }
  add(code.slice(last), "plain");
  return lines;
}

/** One line of coloured code. */
export function Line({ bits }: { bits: Bit[] }) {
  return bits.map((bit, i) => (
    <span key={i} className={INK[bit.ink]}>
      {bit.text}
    </span>
  ));
}
