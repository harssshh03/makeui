"use client";

import * as React from "react";
import { NotePencilIcon } from "@phosphor-icons/react";

import { ActionMorph } from "@/components/ui/action-morph";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [note, setNote] = React.useState("");
  return (
    <div className="grid h-56 w-full place-items-center">
      <ActionMorph label="Add a note" icon={<NotePencilIcon weight="bold" className="size-4" />}>
        {(close) => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setNote("");
              close();
            }}
          >
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-label="Note"
              rows={3}
              placeholder="What should people know?"
              className="block w-full resize-none border-0 bg-transparent p-1 text-base text-fg outline-none placeholder:text-muted-foreground focus-visible:shadow-none sm:text-sm"
            />
            <div className="flex justify-end gap-1.5 pt-2">
              <Btn tone="quiet" onClick={close}>Cancel</Btn>
              <Btn tone="solid" type="submit" disabled={!note.trim()}>Save note</Btn>
            </div>
          </form>
        )}
      </ActionMorph>
    </div>
  );
}
