"use client";

import { TrashIcon } from "@phosphor-icons/react";

import { HoldToConfirm } from "@/components/ui/hold-to-confirm";

export default function Demo() {
  return (
    <HoldToConfirm
      label="Hold to delete"
      doneLabel="Deleted"
      icon={<TrashIcon weight="bold" className="size-4" />}
      onConfirm={() => undefined}
    />
  );
}
