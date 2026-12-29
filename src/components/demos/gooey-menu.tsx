"use client";

import * as React from "react";
import { ImageIcon, MicrophoneIcon, PencilSimpleIcon } from "@phosphor-icons/react";

import { GooeyMenu } from "@/components/ui/gooey-menu";

export default function Demo() {
  const [last, setLast] = React.useState("Pick one to add");
  const add = (what: string) => () => setLast(`Added a ${what}`);
  return (
    <div className="flex flex-col items-center gap-2">
      <GooeyMenu
        label="Add"
        defaultOpen
        items={[
          { label: "Picture", icon: <ImageIcon className="size-5.5" />, onSelect: add("picture") },
          { label: "Voice note", icon: <MicrophoneIcon className="size-5.5" />, onSelect: add("voice note") },
          { label: "Drawing", icon: <PencilSimpleIcon className="size-5.5" />, onSelect: add("drawing") },
        ]}
      />
      <p role="status" className="m-0 text-sm text-muted-foreground">
        {last}
      </p>
    </div>
  );
}
