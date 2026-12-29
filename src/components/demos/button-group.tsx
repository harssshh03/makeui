"use client";

import * as React from "react";
import { ArchiveIcon, ArrowBendUpLeftIcon, ArrowBendUpRightIcon, TrashIcon } from "@phosphor-icons/react";

import { ButtonGroup } from "@/components/ui/button-group";

export default function Demo() {
  const [last, setLast] = React.useState("Nothing pressed yet");
  return (
    <div className="flex flex-col items-center gap-4">
      <ButtonGroup
        label="Message"
        onPress={(id) => setLast(`You pressed ${id}`)}
        buttons={[
          { id: "reply", label: "Reply", icon: <ArrowBendUpLeftIcon weight="bold" /> },
          { id: "forward", label: "Forward", icon: <ArrowBendUpRightIcon weight="bold" /> },
          { id: "archive", label: "Archive", icon: <ArchiveIcon weight="bold" />, iconOnly: true },
          { id: "delete", label: "Delete", icon: <TrashIcon weight="bold" />, iconOnly: true },
        ]}
      />
      <p role="status" className="m-0 text-[13px] text-muted">{last}</p>
    </div>
  );
}
