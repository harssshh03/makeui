"use client";

import * as React from "react";
import { TrashIcon } from "@phosphor-icons/react";

import { ConfirmMorph } from "@/components/ui/confirm-morph";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [gone, setGone] = React.useState(false);
  return (
    <div className="grid h-16 place-items-center">
      {gone ? (
        <Btn tone="quiet" onClick={() => setGone(false)}>Gone. Bring it back</Btn>
      ) : (
        <ConfirmMorph
          label="Delete album"
          icon={<TrashIcon weight="bold" className="size-4" />}
          question="Delete 214 photos?"
          onConfirm={() => setGone(true)}
        />
      )}
    </div>
  );
}
