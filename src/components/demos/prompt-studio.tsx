"use client";

import * as React from "react";

import { PromptStudio, type PromptVersion } from "@/components/ui/prompt-studio";

export default function Demo() {
  const [versions, setVersions] = React.useState<PromptVersion[]>([
    { id: "1", text: "Answer {{name}}.", note: "Leo, last week" },
    { id: "2", text: "Write to {{name}} about {{problem}}. Be kind.", note: "Mina, yesterday" },
    { id: "3", text: "Write two short sentences to {{name}}, who had this problem: {{problem}}. Say sorry once, then say what happens next.", note: "You, this morning" },
  ]);
  return (
    <PromptStudio
      versions={versions}
      examples={{ name: "Ruth", problem: "a torn rain jacket" }}
      onSave={(text) => setVersions((all) => [...all, { id: String(all.length + 1), text, note: "You, just now" }])}
      onRun={(prompt) =>
        new Promise((ok) =>
          setTimeout(() => {
            const who = prompt.match(/to (\w+)/)?.[1] ?? "there";
            ok(`Dear ${who}, I am sorry about that. A new one leaves tomorrow morning, and you can keep the old one for the garden.`);
          }, 1100),
        )
      }
    />
  );
}
