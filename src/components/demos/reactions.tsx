"use client";

import * as React from "react";

import { Reactions, type Reaction } from "@/components/ui/reactions";

export default function Demo() {
  const [value, setValue] = React.useState<Reaction[]>([
    { emoji: "🎉", name: "Well done", people: ["Asha", "Leo", "Mina"] },
    { emoji: "👀", name: "Looking", people: ["Tom"] },
  ]);
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-2.5 text-left">
      <p className="m-0 rounded-[20px] rounded-bl-md bg-bg px-4 py-2.5 text-[15px] text-fg shadow-[var(--shadow-tactile-surface)]">
        The new shop is live. Thank you all for the last two weeks.
      </p>
      <Reactions value={value} onValueChange={setValue} />
    </div>
  );
}
