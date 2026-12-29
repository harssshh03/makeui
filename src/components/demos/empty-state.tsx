"use client";

import { CookingPotIcon } from "@phosphor-icons/react";

import { EmptyState } from "@/components/ui/empty-state";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  return (
    <EmptyState title="No recipes yet" icon={<CookingPotIcon />} action={<><Btn tone="solid">Write one</Btn><Btn>Bring them in</Btn></>}>
      Write down the first one, or bring them over from another app.
    </EmptyState>
  );
}
