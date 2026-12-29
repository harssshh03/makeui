"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { ScrubInput } from "@/components/ui/scrub-input";

export default function Demo() {
  const [box, setBox] = React.useState({ w: 128, h: 84, r: 18, a: -6 });
  const put = (key: keyof typeof box) => (v: number) => setBox((b) => ({ ...b, [key]: v }));
  return (
    <Panel className="flex max-w-80 flex-col gap-4">
      <div className="grid h-40 place-items-center overflow-hidden rounded-2xl bg-surface">
        <div className="bg-brand" style={{ width: box.w, height: box.h, borderRadius: box.r, rotate: `${box.a}deg` }} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ScrubInput label="Width" unit="px" min={20} max={240} value={box.w} onValueChange={put("w")} />
        <ScrubInput label="Height" unit="px" min={20} max={150} value={box.h} onValueChange={put("h")} />
        <ScrubInput label="Corner" unit="px" min={0} max={75} value={box.r} onValueChange={put("r")} />
        <ScrubInput label="Turn" unit="°" min={-180} max={180} value={box.a} onValueChange={put("a")} />
      </div>
    </Panel>
  );
}
