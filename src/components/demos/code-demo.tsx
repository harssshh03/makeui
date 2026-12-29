"use client";

import * as React from "react";

import { CodeDemo } from "@/components/ui/code-demo";
import { Btn, Swap } from "@/components/ui/kit";

function Note() {
  return (
    <div className="w-full max-w-60 rounded-2xl bg-bg p-4 shadow-[var(--shadow-tactile-surface)]">
      <p className="m-0 text-[13px] text-muted-foreground">Upper valley, 6:42</p>
      <p className="mt-1.5 mb-0 leading-relaxed">Two herons by the water</p>
    </div>
  );
}

function Counter() {
  const [n, setN] = React.useState(12);
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="text-6xl font-semibold tracking-[-0.05em] tabular-nums">
        <Swap id={n}>{n}</Swap>
      </span>
      <Btn tone="solid" onClick={() => setN(n + 1)}>
        One more bird
      </Btn>
    </div>
  );
}

export default function Demo() {
  return (
    <CodeDemo
      title="Six lines to your first note"
      text="Everything in the notebook can be read and written from your own code."
      tabs={[
        {
          name: "Write",
          code: `import { notebook } from "fieldnote";

await notebook("valley").write({
  place: "Upper valley",
  text: "Two herons by the water",
});`,
          result: <Note />,
        },
        {
          name: "Count",
          code: `const birds = notebook("valley")
  .count("bird");

birds.add(1);
// The number is the same on every phone.
show(birds.total);`,
          result: <Counter />,
        },
      ]}
    />
  );
}
