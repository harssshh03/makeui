"use client";

import { CodeMagicMove } from "@/components/ui/code-magic-move";

const STEPS = [
  {
    note: "Works, but asks for one cup at a time",
    code: `function order(cups) {
  const list = [];
  for (const cup of cups) {
    list.push(pour(cup));
  }
  return list;
}`,
  },
  {
    note: "The loop was only a map",
    code: `function order(cups) {
  return cups.map((cup) => pour(cup));
}`,
  },
  {
    note: "Now all cups are poured at once",
    code: `async function order(cups) {
  return Promise.all(
    cups.map((cup) => pour(cup))
  );
}`,
  },
];

export default function Demo() {
  return <CodeMagicMove steps={STEPS} className="max-w-104" />;
}
