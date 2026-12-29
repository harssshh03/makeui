"use client";

import * as React from "react";
import { TrashIcon } from "@phosphor-icons/react";

import { Btn, Panel } from "@/components/ui/kit";
import { UndoToast } from "@/components/ui/undo-toast";

const MAIL = ["Invoice from Harbor", "Dinner on Saturday?", "Your ticket for the ferry"];

export default function Demo() {
  const [mail, setMail] = React.useState(MAIL.slice(0, 2));
  const [gone, setGone] = React.useState<string | null>(MAIL[2]!);
  return (
    <div className="flex w-full max-w-80 flex-col gap-4">
      <Panel className="flex h-46 flex-col p-2">
        {mail.map((m) => (
          <div key={m} className="flex h-14 items-center justify-between rounded-2xl pr-2 pl-3.5">
            <span className="truncate font-medium">{m}</span>
            <Btn
              size="icon"
              tone="quiet"
              aria-label={`Delete ${m}`}
              onClick={() => {
                setMail((all) => all.filter((x) => x !== m));
                setGone(m);
              }}
            >
              <TrashIcon className="size-4.5" />
            </Btn>
          </div>
        ))}
        {mail.length === 0 ? <p className="m-auto text-muted-foreground">Nothing left to read</p> : null}
      </Panel>
      <UndoToast
        message={gone ? "Deleted" : null}
        onExpire={() => setGone(null)}
        onUndo={() => {
          if (gone) setMail((all) => [...all, gone]);
          setGone(null);
        }}
      />
    </div>
  );
}
