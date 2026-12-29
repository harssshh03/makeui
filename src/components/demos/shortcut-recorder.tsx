"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { ShortcutRecorder } from "@/components/ui/shortcut-recorder";

export default function Demo() {
  const [search, setSearch] = React.useState(["Ctrl", "K"]);
  const [note, setNote] = React.useState(["Shift", "N"]);
  const [focus, setFocus] = React.useState<string[]>([]);
  return (
    <Panel className="flex max-w-96 flex-col gap-4">
      <ShortcutRecorder label="Open search" value={search} onValueChange={setSearch} taken={{ [note.join("+")]: "New note" }} />
      <ShortcutRecorder label="New note" value={note} onValueChange={setNote} taken={{ [search.join("+")]: "Open search" }} />
      <ShortcutRecorder label="Quiet mode" value={focus} onValueChange={setFocus} taken={{ [search.join("+")]: "Open search" }} />
    </Panel>
  );
}
