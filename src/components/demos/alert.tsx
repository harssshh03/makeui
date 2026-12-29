"use client";

import * as React from "react";

import { Alert } from "@/components/ui/alert";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [shown, setShown] = React.useState(["pay", "late", "ok"]);
  const hide = (id: string) => () => setShown((s) => s.filter((x) => x !== id));
  return (
    <div className="flex w-full max-w-96 flex-col gap-2.5">
      {shown.includes("pay") ? (
        <Alert tone="bad" title="The last payment did not go through" action={<Btn tone="solid" onClick={hide("pay")}>Use another card</Btn>}>
          The bank said no on Monday. We try again on Friday.
        </Alert>
      ) : null}
      {shown.includes("late") ? (
        <Alert tone="careful" title="Snow on the coast road" onDismiss={hide("late")}>
          Parcels may take a day longer this week.
        </Alert>
      ) : null}
      {shown.includes("ok") ? <Alert tone="good" title="Your page is live" onDismiss={hide("ok")} /> : <Btn onClick={() => setShown(["pay", "late", "ok"])}>Show them again</Btn>}
    </div>
  );
}
