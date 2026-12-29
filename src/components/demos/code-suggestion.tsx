"use client";

import * as React from "react";

import { CodeSuggestion } from "@/components/ui/code-suggestion";

const WHOLE = `// How long until the parcel arrives?
export function daysLeft(arrives: Date) {
  const today = new Date();
  const ms = arrives.getTime() - today.getTime();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

export function say(days: number) {
  if (days === 0) return "It arrives today";
  return days === 1 ? "Tomorrow" : \`In \${days} days\`;
}
`;

/* Stands in for your model: it knows how this file ends, and offers the rest of the line. */
async function suggest(before: string) {
  if (!WHOLE.startsWith(before) || before === WHOLE) return null;
  const rest = WHOLE.slice(before.length);
  const line = rest.match(/^\n*[^\n]*/)?.[0] ?? rest;
  return line || null;
}

export default function Demo() {
  const [code, setCode] = React.useState(() => WHOLE.slice(0, WHOLE.indexOf("const ms") + 9));
  return <CodeSuggestion file="delivery.ts" value={code} onValueChange={setCode} suggest={suggest} />;
}
