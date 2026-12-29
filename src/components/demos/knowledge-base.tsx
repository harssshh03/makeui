"use client";

import * as React from "react";
import { FilePdfIcon, GlobeIcon, NotebookIcon } from "@phosphor-icons/react";

import { KnowledgeBase, type KnowledgeSource, type KnowledgeHit } from "@/components/ui/knowledge-base";

const HITS: [RegExp, KnowledgeHit][] = [
  [/dog|ferry|boat/i, { source: "site", text: "Dogs travel free on every ferry, on a short lead." }],
  [/refund|money|back/i, { source: "rules", text: "Money back within 30 days, no questions asked." }],
  [/key|hut|door/i, { source: "notes", text: "The spare key of the north hut is under the third stone." }],
];

export default function Demo() {
  const [sources, setSources] = React.useState<KnowledgeSource[]>([
    { id: "site", name: "fieldnote.example", icon: <GlobeIcon weight="fill" />, amount: "214 pages", read: "2 hours ago", state: "fresh" },
    { id: "rules", name: "House rules.pdf", icon: <FilePdfIcon weight="fill" />, amount: "18 pages", read: "4 months ago", state: "old" },
    { id: "notes", name: "Notes from the guides", icon: <NotebookIcon weight="fill" />, amount: "63 notes", read: "yesterday", state: "fresh" },
  ]);
  const set = (id: string, change: Partial<KnowledgeSource>) => setSources((all) => all.map((s) => (s.id === id ? { ...s, ...change } : s)));
  return (
    <KnowledgeBase
      sources={sources}
      onRefresh={(id) => {
        set(id, { state: "reading" });
        setTimeout(() => set(id, { state: "fresh", read: "just now" }), 1800);
      }}
      onTest={(q) => new Promise((ok) => setTimeout(() => ok(HITS.find(([r]) => r.test(q))?.[1] ?? null), 700))}
    />
  );
}
