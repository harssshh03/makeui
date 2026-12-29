"use client";

import { Panel } from "@/components/ui/kit";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

const NOTE = `<p>We open the shop on <b>Saturday at ten</b>. Before that:</p><ul><li>Fill the front shelf</li><li>Print the new price list</li><li>Ask <a href="https://harbor.example">Harbor</a> about the lamps</li></ul>`;

export default function Demo() {
  return (
    <Panel className="max-w-100 p-6 pt-14">
      <RichTextEditor label="Shop note" defaultValue={NOTE} />
      <p className="m-0 mt-3 text-[13px] text-muted-foreground">Select a few words to style them.</p>
    </Panel>
  );
}
