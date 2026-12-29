"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import { Btn } from "@/components/ui/kit";

const STATES = ["online", "away", "busy", "offline"] as const;

export default function Demo() {
  const [at, setAt] = React.useState(0);
  const [progress, setProgress] = React.useState(0.62);
  return (
    <div className="flex flex-col items-center gap-9">
      <div className="flex items-center gap-5">
        <Avatar name="Asha Rao" src="/images/nature/lake-640.avif" size={72} state={STATES[at]} />
        <Avatar name="Leo Martin" size={72} state="online" />
        <Avatar name="Mina Okafor" size={72} progress={progress} />
      </div>
      <div className="flex items-center gap-3">
        {[48, 40, 32, 24].map((size) => (
          <Avatar key={size} name="Sofia Lind" size={size} state={size > 24 ? "away" : undefined} />
        ))}
      </div>
      <div className="flex gap-2">
        <Btn className="bg-bg" onClick={() => setAt((at + 1) % STATES.length)}>
          Change the dot
        </Btn>
        <Btn className="bg-bg" onClick={() => setProgress(progress >= 1 ? 0.2 : Math.min(1, progress + 0.2))}>
          Fill the line
        </Btn>
      </div>
    </div>
  );
}
