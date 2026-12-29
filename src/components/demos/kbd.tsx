"use client";

import { Kbd } from "@/components/ui/kbd";
import { Panel, PanelHead } from "@/components/ui/kit";

const KEYS = [
  ["Search", "mod+K"],
  ["New note", "N"],
  ["Go back", "mod+shift+left"],
  ["Send", "mod+enter"],
  ["Close", "esc"],
] as const;

export default function Demo() {
  return (
    <Panel className="max-w-80">
      <PanelHead title="Keys" note="Press them. They sink." className="mb-3" />
      <dl className="m-0 flex flex-col">
        {KEYS.map(([what, keys]) => (
          <div key={what} className="flex h-10 items-center justify-between">
            <dt className="text-body">{what}</dt>
            <dd className="m-0">
              <Kbd keys={keys} />
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
