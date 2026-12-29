"use client";

import * as React from "react";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react";

import { ActionButton } from "@/components/ui/action-button";

export default function Demo() {
  const [tries, setTries] = React.useState(0);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ActionButton
        icon={<PaperPlaneTiltIcon weight="fill" className="size-4" />}
        busy="Sending"
        done="Sent to 214 people"
        onAction={() => new Promise((resolve) => setTimeout(resolve, 1600))}
      >
        Send newsletter
      </ActionButton>
      <ActionButton
        busy="Paying"
        done="Paid"
        failed="Card declined, try again"
        onAction={async () => {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          setTries(tries + 1);
          if (tries % 2 === 0) throw new Error("declined");
        }}
      >
        Pay $24
      </ActionButton>
    </div>
  );
}
