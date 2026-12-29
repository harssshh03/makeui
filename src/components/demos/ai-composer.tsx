"use client";

import * as React from "react";
import { BrainIcon, GlobeSimpleIcon, TableIcon } from "@phosphor-icons/react";

import { AiComposer } from "@/components/ui/ai-composer";
import { Swap } from "@/components/ui/kit";

const TOOLS = [
  { id: "web", label: "Search the web", icon: <GlobeSimpleIcon weight="bold" /> },
  { id: "think", label: "Think longer", icon: <BrainIcon weight="bold" /> },
  { id: "table", label: "Make a table", icon: <TableIcon weight="bold" /> },
];

export default function Demo() {
  const [busy, setBusy] = React.useState(false);
  const [last, setLast] = React.useState("");

  React.useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 4000);
    return () => clearTimeout(timer);
  }, [busy, last]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <p role="status" className="m-0 h-5 px-4 text-left text-sm text-body">
        <Swap id={busy ? "busy" : last ? "sent" : "empty"}>
          {busy ? "Writing. Press the button to stop." : last ? `Last message: “${last}”` : "Try Enter, a pasted picture or a dropped file."}
        </Swap>
      </p>
      <AiComposer
        tools={TOOLS}
        busy={busy}
        onStop={() => setBusy(false)}
        onSend={({ text, files }) => {
          setLast(text || `${files.length} ${files.length === 1 ? "file" : "files"}`);
          setBusy(true);
        }}
      />
    </div>
  );
}
