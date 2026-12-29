"use client";

import { Panel } from "@/components/ui/kit";
import { SplitBar } from "@/components/ui/split-bar";

export default function Demo() {
  return (
    <Panel className="max-w-100">
      <SplitBar
        title="Phone storage"
        format={(v) => `${v} GB`}
        parts={[
          { label: "Photos", value: 74 },
          { label: "Apps", value: 31 },
          { label: "Music", value: 12 },
          { label: "Everything else", value: 9 },
        ]}
      />
    </Panel>
  );
}
