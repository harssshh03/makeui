"use client";

import * as React from "react";

import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Btn } from "@/components/ui/kit";

const PATH = ["Studio", "Projects", "2026", "Harbor house", "Kitchen", "Cupboards"].map((label) => ({ label }));

export default function Demo() {
  const [depth, setDepth] = React.useState(6);
  return (
    <div className="flex flex-col items-center gap-5">
      <Breadcrumb steps={PATH.slice(0, depth)} onStep={(_, i) => setDepth(i + 1)} />
      <Btn tone="soft" disabled={depth === PATH.length} onClick={() => setDepth(depth + 1)}>
        Go one deeper
      </Btn>
    </div>
  );
}
